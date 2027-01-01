import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import Report from "@/components/Report";
import { businessVisitor, type Diagnosis } from "@/lib/business";
import { showTime } from "@/lib/days";

export const metadata: Metadata = { title: "Diagnosis report | Mastermind ScaleUp", robots: { index: false } };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, business } = await businessVisitor(`/business/diagnosis/${id}`);
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await supabase.from("business_diagnoses").select("id, business_id, answers, created_at").eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load the report", { cause: error });
  if (!data) notFound();
  const found = data as Diagnosis & { business_id: string }, mine = found.business_id === business?.id;
  const tasks = await supabase.from("business_tasks").select("title").eq("business_id", found.business_id);
  if (tasks.error) throw new Error("Could not load the to-do list", { cause: tasks.error });
  return (
    <div className="wrap py-8 lg:py-12">
      <Link href={mine ? "/business" : `/business/manage/${found.business_id}`} className="focus-ring underline underline-offset-4 inline-block py-2">{mine ? "My business" : "Back to this business"}</Link>
      <h1 className="title-big mt-2 mb-8">Diagnosis report, {showTime(found.created_at)}</h1>
      <Report answers={found.answers} business={found.business_id} tasks={tasks.data.map((t) => t.title as string)} />
    </div>
  );
}
