"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FAILED, type FormState } from "@/lib/form";
import { requireOwner } from "@/lib/learning";
import { sendSoon } from "@/lib/leads/send";

/** Actions every organisation’s admin page shares. */
export async function decideRequest(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/admin");
  const input = z.object({ request: z.uuid(), approve: z.enum(["yes", "no"]).transform((v) => v === "yes") }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { data, error } = await supabase.rpc("decide_plan_request", input.data);
  if (error || !data) return FAILED;
  sendSoon();
  revalidatePath("/[site]/manage", "layout"); revalidatePath("/scaleup/manage", "layout");
  return { saved: true };
}

export async function setEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireOwner("/admin");
  const input = z.object({ enquiry: z.uuid(), new_status: z.enum(["new", "contacted"]) }).safeParse(Object.fromEntries(form));
  if (!input.success) return FAILED;
  const { data, error } = await supabase.rpc("set_enquiry", input.data);
  if (error || !data) return FAILED;
  revalidatePath("/admin"); revalidatePath("/[site]/manage", "layout"); revalidatePath("/scaleup/manage", "layout");
  return { saved: true };
}
