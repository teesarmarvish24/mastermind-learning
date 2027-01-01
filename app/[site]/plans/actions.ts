"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/lib/form";
import { sendSoon } from "@/lib/leads/send";
import { createClient } from "@/lib/supabase/server";

export async function askForPlan(_: FormState, form: FormData): Promise<FormState> {
  const input = z.object({
    programme: z.enum(["learning", "simulation", "scaleup"]), plan: z.enum(["basic", "premium"], "Choose a plan."),
    phone: z.string().trim().max(40, "That phone number is too long."), background: z.string().trim().max(300, "Keep this under 300 characters."), note: z.string().trim().max(1000, "Keep the note under 1,000 characters."),
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { error } = await (await createClient()).from("plan_requests").insert(input.data);
  if (error?.code === "23505") return { error: "You already have a request waiting." };
  if (error) return { error: "Your request was not sent. Please try again." };
  sendSoon();
  revalidatePath("/[site]/plans", "page");
  return { saved: true };
}
