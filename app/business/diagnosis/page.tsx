import type { Metadata } from "next";
import Link from "next/link";
import BusinessNav from "@/components/BusinessNav";
import Interview from "@/components/Interview";
import { requireBusiness, type Diagnosis } from "@/lib/business";
import { showTime } from "@/lib/days";
import { diagnose } from "@/lib/diagnosis";

export const metadata: Metadata = { title: "Business diagnosis | Mastermind ScaleUp", robots: { index: false } };

export default async function DiagnosisPage() {
  const { supabase, business } = await requireBusiness("/business/diagnosis");
  const { data, error } = await supabase.from("business_diagnoses").select("id, answers, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(20);
  if (error) throw new Error("Could not load the diagnoses", { cause: error });
  return (
    <div className="wrap py-8 lg:py-12">
      <BusinessNav here="/business/diagnosis" />
      <h1 className="title-big">Business diagnosis</h1>
      <p className="text-lg text-navy-800 mt-3 mb-8 max-w-[44rem]">Answer from what really happened last week, not from how it should work. ScaleUp can read your answers.</p>
      <div className="grid lg:grid-cols-[8fr_4fr] gap-8 items-start">
        <Interview business={business.id} />
        {data.length > 0 && <section className="panel"><h2 className="title-small mb-3">Earlier reports</h2><ul className="divide-y divide-navy-200">{(data as Diagnosis[]).map((d) => { const r = diagnose(d.answers); return <li key={d.id}><Link href={`/business/diagnosis/${d.id}`} className="focus-ring group block py-4"><span className="font-semibold group-hover:underline underline-offset-4">{showTime(d.created_at)}</span>{r && <span className="block text-navy-700">{r.score} of 100. Limit: {r.limit.name.toLowerCase()}</span>}</Link></li>; })}</ul></section>}
      </div>
    </div>
  );
}
