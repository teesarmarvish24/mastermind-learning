"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/learning";
import { FILE_TYPES, MAX_FILE_BYTES } from "@/lib/files";
import { videoEmbedUrl } from "@/lib/video";

export type FormState = { error?: string; saved?: boolean };
const FAILED = { error: "That could not be saved. Please try again." };
const firstProblem = (error: z.ZodError): FormState => ({ error: error.issues[0].message });
const title = (max: number) => z.string().trim().min(1, "Please enter a title.").max(max, `Keep the title under ${max} characters.`);
const published = z.literal("on").optional().transform(Boolean);

export async function createCourse(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({ title: title(120) }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { data, error } = await supabase.from("courses").insert({ title: input.data.title }).select("id").single();
  if (error) return FAILED;
  redirect(`/tutorials/manage/${data.id}`);
}

export async function saveCourse(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({ id: z.uuid(), title: title(120), summary: z.string().trim().max(1000, "Keep the summary under 1,000 characters."), published }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { id, ...fields } = input.data;
  const { data, error } = await supabase.from("courses").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id).select("id");
  if (error || !data.length) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export async function addLesson(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({ course_id: z.uuid(), title: title(160) }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { data: last } = await supabase.from("course_lessons").select("position").eq("course_id", input.data.course_id).order("position", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("course_lessons").insert({ ...input.data, position: Math.min((last?.position ?? 0) + 1, 999) });
  if (error) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export async function saveLesson(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({
    id: z.uuid(),
    title: title(160),
    body: z.string().trim().max(20000, "Keep the notes under 20,000 characters."),
    video_url: z.string().trim().max(500, "That link is too long.")
      .refine((v) => !v || videoEmbedUrl(v), "Use a full YouTube, Vimeo or Google Drive video link, starting with https://")
      .transform((v) => v || null),
    position: z.coerce.number("Order must be a number.").int("Order must be a whole number.").min(1, "Order starts at 1.").max(999, "Order can be at most 999."),
    published,
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { id, ...fields } = input.data;
  const { data, error } = await supabase.from("course_lessons").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id).select("id");
  if (error || !data.length) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

/** Called after the browser has uploaded the file to the private store. */
export async function recordFile(raw: unknown): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({
    lesson_id: z.uuid(), file_name: z.string().trim().min(1).max(200), path: z.string().max(200),
    mime_type: z.enum(Object.values(FILE_TYPES)), size_bytes: z.number().int().positive().max(MAX_FILE_BYTES),
  }).refine((f) => f.path.startsWith(`${f.lesson_id}/`)).safeParse(raw);
  if (!input.success) return FAILED;
  const { error } = await supabase.from("lesson_files").insert(input.data);
  if (error) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export async function removeFile(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const { data: file } = await supabase.from("lesson_files").select("path").eq("id", id.data).maybeSingle();
  if (!file) return FAILED;
  const { error: storeError } = await supabase.storage.from("tutorials").remove([file.path]);
  if (storeError) return { error: "The file could not be removed. Please try again." };
  const { error } = await supabase.from("lesson_files").delete().eq("id", id.data);
  if (error) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export async function createJoinLink(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const input = z.object({ max_uses: z.coerce.number("Enter how many students.").int("Enter a whole number.").min(1, "Enter at least 1.").max(500, "One link can take at most 500 students.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return firstProblem(input.error);
  const { error } = await supabase.from("learning_join_links").insert(input.data);
  if (error) return FAILED;
  revalidatePath("/tutorials/manage");
  return { saved: true };
}

export async function closeJoinLink(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return FAILED;
  const { data, error } = await supabase.from("learning_join_links").update({ active: false }).eq("id", id.data).select("id");
  if (error || !data.length) return FAILED;
  revalidatePath("/tutorials/manage");
  return { saved: true };
}
