"use server";

import { redirect } from "next/navigation";
import { isSchool } from "@/lib/sites";
import { createClient } from "@/lib/supabase/server";

export async function join(_: string, form: FormData): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_tutorials", { join_code: String(form.get("code") ?? "").slice(0, 64) });
  if (error) return "Something went wrong. Please try again.";
  if (!data) return "This link has expired or is full. Ask your tutor for a new one.";
  const site = String(form.get("site"));
  redirect(`/${isSchool(site) ? site : "learning"}/portal`);
}
