"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { learningVisitor } from "@/lib/learning";
import type { FormState } from "./manage/actions";

const FAILED = { error: "That could not be saved. Please try again." };

/** Student actions. Each one is checked again by the database, which only accepts lessons this person can open. */
async function student() {
  return learningVisitor("/tutorials");
}

export async function setFinished(lesson: string, finished: boolean): Promise<FormState> {
  const visitor = await student(), id = z.uuid().safeParse(lesson);
  if (!id.success) return FAILED;
  const table = visitor.supabase.from("lesson_progress");
  const { error } = finished ? await table.insert({ lesson_id: id.data }) : await table.delete().eq("lesson_id", id.data).eq("user_id", visitor.user.id);
  // 23505: it was already marked, perhaps on another device.
  if (error && error.code !== "23505") return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export async function saveNote(_: FormState, form: FormData): Promise<FormState> {
  const visitor = await student();
  const input = z.object({ lesson_id: z.uuid(), body: z.string().max(10000, "Keep your notes under 10,000 characters.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { body, lesson_id } = input.data, updated_at = new Date().toISOString();
  const notes = () => visitor.supabase.from("lesson_notes");
  const { data, error } = await notes().update({ body, updated_at }).eq("lesson_id", lesson_id).eq("user_id", visitor.user.id).select("lesson_id");
  if (error) return FAILED;
  if (!data.length && (await notes().insert({ lesson_id, body, updated_at })).error) return FAILED;
  return { saved: true };
}

export async function askQuestion(_: FormState, form: FormData): Promise<FormState> {
  const visitor = await student();
  const input = z.object({ lesson_id: z.uuid(), body: z.string().trim().min(3, "Write your question.").max(2000, "Keep your question under 2,000 characters.") }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { error } = await visitor.supabase.from("lesson_questions").insert(input.data);
  if (error) return FAILED;
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}

export type Marked = { score: number; total: number; questions: { id: string; right: boolean; correct: number; explanation: string }[] };
export async function markQuiz(lesson: string, answers: Record<string, number>): Promise<Marked | null> {
  const visitor = await student();
  const input = z.object({ lesson: z.uuid(), answers: z.record(z.uuid(), z.number().int().min(1).max(6)) }).safeParse({ lesson, answers });
  if (!input.success) return null;
  const { data, error } = await visitor.supabase.rpc("mark_quiz", input.data);
  return error ? null : (data as Marked | null);
}

export async function sendPaper(assessment: string, answers: Record<string, { choice?: number; written?: string }>): Promise<FormState> {
  const visitor = await student();
  const input = z.object({ which: z.uuid(), answers: z.record(z.uuid(), z.object({ choice: z.number().int().min(1).max(6).optional(), written: z.string().max(8000).optional() })) }).safeParse({ which: assessment, answers });
  if (!input.success) return { error: "An answer is too long. Keep each one under 8,000 characters." };
  const { data, error } = await visitor.supabase.rpc("send_paper", input.data);
  if (error) return { error: "Your answers could not be sent. They are still here, so please try again." };
  if (!data) return { error: "This assessment has closed, or you have already sent your answers." };
  revalidatePath("/tutorials", "layout");
  return { saved: true };
}
