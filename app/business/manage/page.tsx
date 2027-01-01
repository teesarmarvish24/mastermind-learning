import type { Metadata } from "next";
import Link from "next/link";
import { requireOwner } from "@/lib/learning";
import { PLAN_NAMES, type Plan } from "@/lib/plans";

export const metadata: Metadata = { title: "Businesses | Mastermind ScaleUp", robots: { index: false } };
type Row = { id: string; name: string; sells: string; plan: Plan; full_name: string | null; email: string; diagnoses: number };

export default async function BusinessesPage() {
  const { supabase } = await requireOwner("/business/manage");
  const { data, error } = await supabase.rpc("list_businesses");
  if (error) throw new Error("Could not load the businesses", { cause: error });
  const list = data as Row[];
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <h1 className="title-big">Businesses ({list.length})</h1>
      <p className="mt-3 mb-8"><Link href="/tutorials/manage#requests" className="focus-ring plain-link">Plan requests are in the tutorials manager</Link></p>
      <ul className="panel divide-y divide-navy-200">
        {list.map((b) => <li key={b.id}><Link href={`/business/manage/${b.id}`} className="focus-ring group block py-4"><span className="title-small break-words group-hover:underline underline-offset-4">{b.name}</span><span className="block break-words">{b.sells}</span><span className="block text-navy-700 break-words">{PLAN_NAMES[b.plan]}, {b.diagnoses} {b.diagnoses === 1 ? "diagnosis" : "diagnoses"}, {b.full_name ?? "no name given"}, {b.email}</span></Link></li>)}
        {!list.length && <li>No business has signed up yet.</li>}
      </ul>
    </div>
  );
}
