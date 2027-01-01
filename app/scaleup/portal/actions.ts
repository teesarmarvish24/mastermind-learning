"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { businessVisitor } from "@/lib/business";
import { isDay } from "@/lib/days";
import { FAILED, firstProblem, type FormState } from "@/lib/form";
import { diagnose, TEXT_MAX } from "@/lib/diagnosis";
import { requireOwner } from "@/lib/learning";
import { GROWTH, STAGES } from "@/lib/growth";
import { sendSoon } from "@/lib/leads/send";
import { PLANS } from "@/lib/plans";

const saved = () => { revalidatePath("/scaleup", "layout"); return { saved: true }; };

const about = z.object({ name: z.string().trim().min(1, "Enter the name of your business.").max(120, "Keep the name under 120 characters."), sells: z.string().trim().min(1, "Say what you sell or do.").max(200, "Keep this under 200 characters.") });
export async function saveBusiness(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, business } = await businessVisitor("/scaleup/portal");
  const input = about.safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  if (business) return (await supabase.from("businesses").update(input.data).eq("id", business.id)).error ? FAILED : saved();
  const { data, error } = await supabase.from("businesses").insert(input.data).select("id").single();
  if (error) return FAILED;
  // The checklist of the first stage
  await supabase.from("business_tasks").insert(GROWTH.diagnose.checklist.map((title) => ({ business_id: data.id, title, stage: "diagnose" })));
  return saved();
}

/** Saves the ten answers, for the person's own business or, for ScaleUp, for one they are interviewing. */
export async function saveDiagnosis(answers: unknown, forBusiness?: string): Promise<FormState> {
  const input = z.array(z.object({ pick: z.number().int().min(0).max(3), text: z.string().trim().max(TEXT_MAX) })).length(10).safeParse(answers);
  if (!input.success || !diagnose(input.data)) return { error: "Choose an answer for all ten questions." };
  let supabase, business: string;
  if (forBusiness) { ({ supabase } = await requireOwner("/scaleup/manage")); business = forBusiness; }
  else { const visitor = await businessVisitor("/scaleup/portal/diagnosis"); if (!visitor.business) return { error: "Add your business first." }; supabase = visitor.supabase; business = visitor.business.id; }
  if (!z.uuid().safeParse(business).success) return FAILED;
  const { data, error } = await supabase.from("business_diagnoses").insert({ business_id: business, answers: input.data }).select("id").single();
  if (error) return FAILED;
  revalidatePath("/scaleup", "layout");
  redirect(`/scaleup/portal/diagnosis/${data.id}`);
}

const task = z.object({ title: z.string().trim().min(1, "Write what needs doing.").max(300, "Keep it under 300 characters."), business_id: z.uuid() });
export async function addTask(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/scaleup/portal");
  const input = task.safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("business_tasks").insert(input.data);
  return error ? FAILED : saved();
}
export async function changeTask(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/scaleup/portal");
  const input = z.object({ id: z.uuid(), to: z.enum(["done", "open", "gone"]) }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { id, to } = input.data, tasks = supabase.from("business_tasks");
  const { data, error } = await (to === "gone" ? tasks.delete() : tasks.update({ done: to === "done" })).eq("id", id).select("id");
  return error || !data.length ? FAILED : saved();
}

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, business, owner } = await businessVisitor("/scaleup/portal/questions");
  const input = z.object({ business_id: z.uuid(), body: z.string().trim().min(1, "Write your message.").max(4000, "Keep it under 4,000 characters.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  if (!owner && input.data.business_id !== business?.id) return FAILED;
  const { error } = await supabase.from("business_messages").insert(input.data);
  if (error?.message === "too_many") return { error: "You have sent many messages in the last hour. Please try again later." };
  if (error) return FAILED;
  sendSoon();
  return saved();
}

const NOT_BOOKED: Record<string, string> = { taken: "Someone has just taken that time. Please choose another.", one_at_a_time: "You already have a meeting booked. Give it up first if you want another time.", plan: "Free includes one meeting. Basic has meetings all the way through.", no_business: "Add your business first." };
export async function bookMeeting(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/scaleup/portal/meetings");
  const input = z.object({ slot: z.uuid("Choose a time."), about: z.string().trim().max(500, "Keep this under 500 characters.") }).safeParse({ slot: form.get("slot") ?? "", about: form.get("about") ?? "" });
  if (!input.success) return firstProblem(input.error);
  const { data, error } = await supabase.rpc("book_meeting", input.data);
  if (error) return FAILED;
  if (data !== "booked") { revalidatePath("/scaleup/portal", "layout"); return { error: NOT_BOOKED[data as string] ?? FAILED.error }; }
  sendSoon();
  return saved();
}
export async function giveUpMeeting(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/scaleup/portal/meetings"), id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const { data, error } = await supabase.rpc("cancel_meeting", { slot: id.data });
  if (error || !data) return FAILED;
  sendSoon();
  return saved();
}

// For ScaleUp only
export async function setBusinessPlan(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage");
  const input = z.object({ person: z.uuid(), new_plan: z.enum(PLANS) }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { data, error } = await supabase.rpc("set_plan", { ...input.data, which: "scaleup" });
  return error || !data ? FAILED : saved();
}
export async function addAdvice(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage");
  const input = z.object({ business_id: z.uuid(), body: z.string().trim().min(1, "Write your advice.").max(4000, "Keep it under 4,000 characters.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("business_advice").insert(input.data);
  return error ? FAILED : saved();
}
export async function removeAdvice(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage");
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const { data, error } = await supabase.from("business_advice").delete().eq("id", id.data).select("id");
  return error || !data.length ? FAILED : saved();
}

export async function moveStage(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage");
  const input = z.object({ business: z.uuid(), new_stage: z.enum(STAGES, "Choose a stage.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { data, error } = await supabase.rpc("set_stage", { ...input.data, items: GROWTH[input.data.new_stage].checklist });
  return error || !data ? FAILED : saved();
}
export async function openTimes(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage/meetings");
  const input = z.object({
    day: z.string().refine(isDay, "Choose a day."), from: z.string().regex(/^\d{2}:\d{2}$/, "Choose when to start."), count: z.coerce.number("Enter how many.").int("Use a whole number.").min(1, "Open at least one.").max(12, "Open at most 12 at once."),
    minutes: z.coerce.number("Enter the length in minutes.").int("Use whole minutes.").min(10, "A meeting is at least 10 minutes.").max(180, "A meeting is at most 3 hours."),
    join_url: z.string().trim().max(500, "That link is too long.").regex(/^https:\/\/[^\s]+$/, "Paste the full meeting link, starting with https://"),
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { day, from, count, minutes, join_url } = input.data, first = Date.parse(`${day}T${from}:00+01:00`); // Lagos time
  if (!(first > Date.now())) return { error: "That time has already passed." };
  const { error } = await supabase.from("meetings").insert(Array.from({ length: count }, (_, i) => ({ starts_at: new Date(first + i * minutes * 60_000).toISOString(), minutes, join_url })));
  return error?.code === "23505" ? { error: "One of those times is already open." } : error ? FAILED : saved();
}
/** Takes an open time away, or cancels a booked one and tells the business. */
export async function closeTime(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/scaleup/manage/meetings"), id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const open = await supabase.from("meetings").delete().eq("id", id.data).is("business_id", null).select("id");
  if (open.error) return FAILED;
  if (open.data.length) return saved();
  const { data, error } = await supabase.from("meetings").update({ cancelled: true }).eq("id", id.data).select("id");
  if (error || !data.length) return FAILED;
  sendSoon();
  return saved();
}
