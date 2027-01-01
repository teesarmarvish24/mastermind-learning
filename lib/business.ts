import "server-only";
import { redirect } from "next/navigation";
import type { Answer } from "@/lib/diagnosis";
import type { Order } from "@/lib/order-numbers";
import type { Plan } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";
import type { Supabase } from "@/lib/learning";

export type Business = { id: string; name: string; sells: string; plan: Plan };
export type Diagnosis = { id: string; answers: Answer[]; created_at: string };

/** The signed-in person and their business, if they have added one. */
export async function businessVisitor(path: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/business/login?redirectedFrom=${encodeURIComponent(path)}`);
  const [business, member] = await Promise.all([
    supabase.from("businesses").select("id, name, sells, plan").eq("user_id", user.id).maybeSingle(),
    supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle(),
  ]);
  if (business.error || member.error) throw new Error("Could not load the business", { cause: business.error ?? member.error });
  return { supabase, user, business: business.data as Business | null, owner: member.data?.role === "owner" };
}
/** For pages that need a business. Without one, the person is sent to add it. */
export async function requireBusiness(path: string) {
  const { business, ...rest } = await businessVisitor(path);
  if (!business) redirect("/business");
  return { ...rest, business };
}

export async function loadOrders(supabase: Supabase, business: string): Promise<Order[]> {
  const { data, error } = await supabase.from("business_orders").select("id, customer, phone, item, quantity, price, due, place, stage, paid, delivered_on, created_at").eq("business_id", business).order("created_at", { ascending: false }).limit(1000);
  if (error) throw new Error("Could not load the orders", { cause: error });
  const day = (v: string | null) => v && v.slice(0, 10);
  // Created at is a moment; the day is the one in Lagos
  return data.map(({ created_at, ...o }) => ({ ...o, price: Number(o.price), due: day(o.due), delivered_on: day(o.delivered_on), created_on: new Date(Date.parse(created_at) + 3_600_000).toISOString().slice(0, 10) }));
}
