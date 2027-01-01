"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { businessVisitor } from "@/lib/business";
import { isDay, today } from "@/lib/days";
import { diagnose, TEXT_MAX } from "@/lib/diagnosis";
import { requireOwner } from "@/lib/learning";
import { STAGES } from "@/lib/order-numbers";
import { PLANS } from "@/lib/plans";
import type { FormState } from "@/app/tutorials/manage/actions";

const FAILED = { error: "That could not be saved. Please try again." };
const firstProblem = (error: z.ZodError): FormState => ({ error: error.issues[0].message });
const saved = () => { revalidatePath("/business", "layout"); return { saved: true }; };

const about = z.object({ name: z.string().trim().min(1, "Enter the name of your business.").max(120, "Keep the name under 120 characters."), sells: z.string().trim().min(1, "Say what you sell or do.").max(200, "Keep this under 200 characters.") });
export async function saveBusiness(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, business } = await businessVisitor("/business");
  const input = about.safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = business ? await supabase.from("businesses").update(input.data).eq("id", business.id) : await supabase.from("businesses").insert(input.data);
  return error ? FAILED : saved();
}

/** Saves the ten answers, for the person's own business or, for ScaleUp, for one they are interviewing. */
export async function saveDiagnosis(answers: unknown, forBusiness?: string): Promise<FormState> {
  const input = z.array(z.object({ pick: z.number().int().min(0).max(3), text: z.string().trim().max(TEXT_MAX) })).length(10).safeParse(answers);
  if (!input.success || !diagnose(input.data)) return { error: "Choose an answer for all ten questions." };
  let supabase, business: string;
  if (forBusiness) { ({ supabase } = await requireOwner("/business/manage")); business = forBusiness; }
  else { const visitor = await businessVisitor("/business/diagnosis"); if (!visitor.business) return { error: "Add your business first." }; supabase = visitor.supabase; business = visitor.business.id; }
  if (!z.uuid().safeParse(business).success) return FAILED;
  const { data, error } = await supabase.from("business_diagnoses").insert({ business_id: business, answers: input.data }).select("id").single();
  if (error) return FAILED;
  revalidatePath("/business", "layout");
  redirect(`/business/diagnosis/${data.id}`);
}

const task = z.object({ title: z.string().trim().min(1, "Write what needs doing.").max(300, "Keep it under 300 characters."), business_id: z.uuid() });
export async function addTask(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/business");
  const input = task.safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("business_tasks").insert(input.data);
  return error ? FAILED : saved();
}
export async function changeTask(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/business");
  const input = z.object({ id: z.uuid(), to: z.enum(["done", "open", "gone"]) }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { id, to } = input.data, tasks = supabase.from("business_tasks");
  const { data, error } = await (to === "gone" ? tasks.delete() : tasks.update({ done: to === "done" })).eq("id", id).select("id");
  return error || !data.length ? FAILED : saved();
}

export async function addOrder(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await businessVisitor("/business/orders");
  const input = z.object({
    customer: z.string().trim().min(1, "Enter the customer’s name.").max(120, "That name is too long."), phone: z.string().trim().max(40, "That phone number is too long."),
    item: z.string().trim().min(1, "Enter what was ordered.").max(200, "Keep the item under 200 characters."),
    quantity: z.coerce.number("Enter how many.").int("Use a whole number for the quantity.").min(1, "The quantity must be at least 1.").max(100000, "That quantity is too large."),
    price: z.coerce.number("Enter the price as a number.").min(0, "The price can’t be negative.").max(999_999_999, "That price is too large."),
    due: z.string().refine((v) => !v || isDay(v), "Choose a date.").transform((v) => v || null), place: z.string().trim().max(200, "Keep the address under 200 characters."),
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("business_orders").insert(input.data);
  return error ? FAILED : saved();
}
export async function changeOrder(raw: { id: string; stage?: string; paid?: boolean }): Promise<FormState> {
  const { supabase } = await businessVisitor("/business/orders");
  const input = z.object({ id: z.uuid(), stage: z.enum(STAGES).optional(), paid: z.boolean().optional() }).safeParse(raw);
  if (!input.success) return FAILED;
  const { id, stage, paid } = input.data;
  const fields = { ...(stage && { stage, delivered_on: stage === "delivered" ? today() : null }), ...(paid !== undefined && { paid }) };
  const { data, error } = await supabase.from("business_orders").update(fields).eq("id", id).select("id");
  return error || !data.length ? FAILED : saved();
}

// For ScaleUp only
export async function setBusinessPlan(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/business/manage");
  const input = z.object({ person: z.uuid(), new_plan: z.enum(PLANS) }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { data, error } = await supabase.rpc("set_plan", { ...input.data, which: "scaleup" });
  return error || !data ? FAILED : saved();
}
export async function addAdvice(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/business/manage");
  const input = z.object({ business_id: z.uuid(), body: z.string().trim().min(1, "Write your advice.").max(4000, "Keep it under 4,000 characters.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("business_advice").insert(input.data);
  return error ? FAILED : saved();
}
export async function removeAdvice(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/business/manage");
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const { data, error } = await supabase.from("business_advice").delete().eq("id", id.data).select("id");
  return error || !data.length ? FAILED : saved();
}
