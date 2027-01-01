import type { Metadata } from "next";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { Enquiries, PlanRequests } from "@/components/Waiting";
import { GROWTH, type Stage } from "@/lib/growth";
import { requireOwner } from "@/lib/learning";
import { PLAN_NAMES, type Plan } from "@/lib/plans";

export const metadata: Metadata = { title: "Waiting for you", robots: { index: false } };
type Row = { id: string; name: string; sells: string; plan: Plan; stage: Stage; full_name: string | null; email: string; waiting: boolean };

export default async function BusinessesPage() {
  const { supabase } = await requireOwner("/scaleup/manage");
  const { data, error } = await supabase.rpc("list_clients");
  if (error) throw new Error("Could not load the businesses", { cause: error });
  const list = data as Row[], unread = list.filter((b) => b.waiting).length;
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site="scaleup" />
      <h1 className="title-big mb-8">Waiting for you</h1>
      <div className="space-y-8">
        <PlanRequests supabase={supabase} programme="scaleup" />
        <section className="panel"><h2 className="title-mid">Businesses ({list.length})</h2><p className="text-navy-700 mt-2">{unread ? `${unread} ${unread === 1 ? "is" : "are"} waiting for your reply.` : "Every question has a reply."}</p>
          <ul className="divide-y divide-navy-200 mt-3">
            {list.map((b) => <li key={b.id}><Link href={`/scaleup/manage/${b.id}`} className="focus-ring group grid sm:grid-cols-[1fr_auto] gap-x-6 py-4"><span className="min-w-0"><span className="title-small break-words group-hover:underline underline-offset-4">{b.name}</span><span className="block break-words">{b.sells}</span><span className="block text-navy-700 break-words">{b.full_name ?? "No name given"}, {b.email}</span></span><span className="sm:text-right text-navy-800">{GROWTH[b.stage].name}, {PLAN_NAMES[b.plan]}{b.waiting && <strong className="block text-accent">Wrote to you</strong>}</span></Link></li>)}
            {!list.length && <li className="py-3">No business has signed up yet.</li>}
          </ul>
        </section>
        <Enquiries supabase={supabase} vertical="scaleup" />
      </div>
    </div>
  );
}
