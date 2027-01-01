import "server-only";
import { redirect } from "next/navigation";
import type { Answer } from "@/lib/diagnosis";
import type { Stage } from "@/lib/growth";
import { signedIn, type Supabase } from "@/lib/learning";
import type { Plan } from "@/lib/plans";

export type Business = { id: string; name: string; sells: string; plan: Plan; stage: Stage };
export type Diagnosis = { id: string; answers: Answer[]; created_at: string };
export type Task = { id: string; title: string; done: boolean; stage: Stage | null };
export type Message = { id: string; from_scaleup: boolean; body: string; created_at: string };
export type Meeting = { id: string; starts_at: string; minutes: number; join_url: string; topic: string; cancelled: boolean; business_id: string | null };

/** The signed-in person and their business, if they have added one. */
export async function businessVisitor(path: string) {
  const { supabase, user } = await signedIn(path);
  const [business, member] = await Promise.all([
    supabase.from("businesses").select("id, name, sells, plan, stage").eq("user_id", user.id).maybeSingle(),
    supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle(),
  ]);
  if (business.error || member.error) throw new Error("Could not load the business", { cause: business.error ?? member.error });
  return { supabase, user, business: business.data as Business | null, owner: member.data?.role === "owner" };
}
/** For pages that need a business. Without one, the person is sent to add it. */
export async function requireBusiness(path: string) {
  const { business, ...rest } = await businessVisitor(path);
  if (!business) redirect("/scaleup/portal");
  return { ...rest, business };
}

/** Questions and answers, oldest first. Only the latest 200. */
export async function loadMessages(supabase: Supabase, business: string) {
  const { data, error } = await supabase.from("business_messages").select("id, from_scaleup, body, created_at").eq("business_id", business).order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error("Could not load the messages", { cause: error });
  return (data as Message[]).reverse();
}
export const MEETING = "id, starts_at, minutes, join_url, topic, cancelled, business_id";
export const isOver = (m: { starts_at: string; minutes: number }, now = Date.now()) => Date.parse(m.starts_at) + m.minutes * 60_000 <= now;

/** For the owner: every meeting and open time that is not over. The longest meeting is three hours. */
export async function loadComing(supabase: Supabase) {
  const { data, error } = await supabase.from("meetings").select(MEETING).gt("starts_at", new Date(Date.now() - 3 * 3_600_000).toISOString()).order("starts_at").limit(200);
  if (error) throw new Error("Could not load the meetings", { cause: error });
  return (data as Meeting[]).filter((m) => !isOver(m) && !m.cancelled);
}
