import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import Interview from "@/components/Interview";
import { requireOwner } from "@/lib/learning";

export const metadata: Metadata = { title: "Diagnose a business | Mastermind ScaleUp", robots: { index: false } };

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { supabase } = await requireOwner(`/business/manage/${id}/diagnosis`);
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await supabase.from("businesses").select("id, name").eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load the business", { cause: error });
  if (!data) notFound();
  return (
    <div className="max-w-[60rem] mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <Link href={`/business/manage/${id}`} className="focus-ring underline underline-offset-4 inline-block py-2 break-words">{data.name}</Link>
      <h1 className="title-big mt-2">Ask the ten questions</h1>
      <p className="text-lg text-navy-800 mt-3 mb-8">Ask for a real example each time. If you hear “usually we…”, say: “Show me how that happened on Tuesday.” Questions 4, 7 and 9 matter most.</p>
      <Interview business={id} interviewer />
    </div>
  );
}
