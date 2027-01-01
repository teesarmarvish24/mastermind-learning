import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import { Enquiries, PlanRequests } from "@/components/Waiting";
import { showTime } from "@/lib/days";
import { teacher } from "@/lib/learning";
import { answerQuestion } from "./actions";

export const metadata: Metadata = { title: "Waiting for you", robots: { index: false } };

export default async function ManagePage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params, { supabase, subject, portal } = await teacher(site);
  const { data, error } = await supabase.rpc("list_questions", { which: subject });
  if (error) throw new Error("Could not load the questions", { cause: error });
  const open = data as { id: string; body: string; created_at: string; asked_by: string; lesson_title: string; course_id: string; lesson_id: string }[];
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site={site} />
      <h1 className="title-big mb-8">Waiting for you</h1>
      <div className="space-y-8">
        <PlanRequests supabase={supabase} programme={subject} />
        <section id="questions" className="panel scroll-mt-24">
          <h2 className="title-mid">Questions to answer ({open.length})</h2>
          <ul className="divide-y divide-navy-200 mt-2">
            {open.map((q) => (
              <li key={q.id} className="py-5">
                <p className="text-navy-700">{q.asked_by}, {showTime(q.created_at)}, on <Link href={`${portal}/${q.course_id}/${q.lesson_id}`} className="focus-ring underline">{q.lesson_title}</Link></p>
                <p className="whitespace-pre-line break-words my-2 text-lg">{q.body}</p>
                <ActionForm action={answerQuestion} label="Send answer" className="space-y-3"><input type="hidden" name="id" value={q.id} /><label className="label">Your answer<textarea name="answer" rows={3} required maxLength={4000} className="field" /></label></ActionForm>
              </li>
            ))}
            {!open.length && <li className="py-3">No questions are waiting.</li>}
          </ul>
        </section>
        <Enquiries supabase={supabase} vertical={subject === "simulation" ? "simulation_mastery" : "learning"} />
      </div>
    </div>
  );
}
