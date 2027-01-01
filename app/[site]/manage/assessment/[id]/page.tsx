import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import PlanSelect from "@/components/PlanSelect";
import { showTime } from "@/lib/days";
import { teacher, type Assessment } from "@/lib/learning";
import { addAssessmentQuestion, markAnswer, removeAssessment, removeAssessmentQuestion, saveAssessment } from "../../actions";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";

export const metadata: Metadata = { title: "Edit assessment", robots: { index: false } };
type Row = { paper_id: string; full_name: string | null; email: string; sent_at: string; marked: boolean; question_id: string; prompt: string; answer: string | null; is_written: boolean; points: number | null; out_of: number };
/** Lagos time in the shape a date box expects. */
const box = (at: string | null) => (at ? new Date(Date.parse(at) + 3_600_000).toISOString().slice(0, 16) : "");

export default async function EditAssessmentPage({ params }: { params: Promise<{ site: string; id: string }> }) {
  const { site, id } = await params;
  const { supabase, home, subject } = await teacher(site, `/assessment/${id}`);
  if (!z.uuid().safeParse(id).success) notFound();
  const [found, questions, key, sent] = await Promise.all([
    supabase.from("assessments").select("id, course_id, title, description, plan, opens_at, closes_at, published").eq("id", id).maybeSingle(),
    supabase.from("assessment_questions").select("id, prompt, options, points").eq("assessment_id", id).order("created_at"),
    supabase.rpc("list_assessment_key", { which: id }), supabase.rpc("list_papers", { which: id }),
  ]);
  const failed = found.error ?? questions.error ?? key.error ?? sent.error;
  if (failed || !questions.data) throw new Error("Could not load the assessment", { cause: failed });
  if (!found.data) notFound();
  const a = found.data as Assessment, right = new Map((key.data as { id: string; correct: number | null }[]).map((k) => [k.id, k.correct]));
  const papers = [...Map.groupBy(sent.data as Row[], (r) => r.paper_id).values()];

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12"><AdminNav site={site} here="courses" /><div className="panel">
      <Link href={`${home}/courses/${a.course_id}`} className="focus-ring underline inline-block py-2">Back to the course</Link>
      <h1 className="title-mid mt-3 mb-8 break-words">{a.title}</h1>
      <ActionForm action={saveAssessment} label="Save assessment" className="space-y-5 mb-14">
        <input type="hidden" name="id" value={a.id} />
        <label className="label">Title<input name="title" required maxLength={160} defaultValue={a.title} className="field" /></label>
        <label className="label">Instructions<textarea name="description" rows={3} maxLength={2000} defaultValue={a.description} className="field" /></label>
        <div className="grid sm:grid-cols-2 gap-5">
          <label className="label">Opens (Lagos time)<input name="opens_at" type="datetime-local" defaultValue={box(a.opens_at)} className="field" /></label>
          <label className="label">Closes (Lagos time)<input name="closes_at" type="datetime-local" defaultValue={box(a.closes_at)} className="field" /></label>
        </div>
        <PlanSelect name="plan" label="Who can take it" value={a.plan} />
        <label className="flex items-center gap-2.5 font-semibold py-2"><input type="checkbox" name="published" defaultChecked={a.published} className="w-5 h-5" /> Show this assessment to students</label>
      </ActionForm>

      <h2 className="title-small mb-4">Questions ({questions.data.length})</h2>
      <ol className="list-decimal pl-5 space-y-4 mb-8">
        {questions.data.map((q) => <li key={q.id}><span className="break-words whitespace-pre-line">{q.prompt}</span> <span className="text-navy-700 break-words">({q.points} {q.points === 1 ? "mark" : "marks"}) {q.options ? `Right answer: ${q.options[(right.get(q.id) ?? 1) - 1]}` : "Written answer, marked by you."}</span>{!papers.length && <ActionForm action={removeAssessmentQuestion} label="Remove" quiet><input type="hidden" name="id" value={q.id} /></ActionForm>}</li>)}
      </ol>
      {papers.length ? <p className="mb-14">Answers have been sent, so the questions can no longer be changed.</p> : (
        <ActionForm action={addAssessmentQuestion} label="Add question" clear className="space-y-5 mb-14">
          <input type="hidden" name="assessment_id" value={a.id} />
          <label className="label">Question<textarea name="prompt" rows={3} required maxLength={2000} className="field" /></label>
          <label className="label">Answers, one on each line. Leave empty for a written answer<textarea name="options" rows={4} maxLength={2000} className="field" /></label>
          <div className="grid sm:grid-cols-2 gap-5"><label className="label">Number of the right answer<input name="correct" type="number" min={1} max={6} className="field" /></label><label className="label">Marks<input name="points" type="number" min={1} max={100} defaultValue={1} required className="field" /></label></div>
        </ActionForm>
      )}

      <h2 className="title-small mb-4">Answers sent ({papers.length})</h2>
      <div className="border-t border-navy-200 mb-14">
        {papers.map((rows) => (
          <details key={rows[0].paper_id} className="border-b border-navy-200">
            <summary className="focus-ring cursor-pointer py-4"><span className="font-semibold break-words">{rows[0].full_name || rows[0].email}</span> <span className="text-navy-700">{showTime(rows[0].sent_at)}, {rows[0].marked ? `${rows.reduce((t, r) => t + (r.points ?? 0), 0)} of ${rows.reduce((t, r) => t + r.out_of, 0)}` : "to be marked"}</span></summary>
            <ol className="space-y-6 pb-8 pt-2">
              {rows.map((r) => (
                <li key={r.question_id}><p className="font-semibold whitespace-pre-line break-words">{r.prompt}</p><p className="mt-1 whitespace-pre-line break-words">{r.answer?.trim() || "No answer"}</p>
                  {r.is_written ? <ActionForm action={markAnswer} label="Save mark" className="flex flex-wrap items-end gap-3 mt-2"><input type="hidden" name="paper" value={r.paper_id} /><input type="hidden" name="question" value={r.question_id} /><label className="label">Marks out of {r.out_of}<input name="given" type="number" min={0} max={r.out_of} required defaultValue={r.points ?? ""} className="field !w-28" /></label></ActionForm> : <p className="text-navy-700">{r.points} of {r.out_of}</p>}
                </li>
              ))}
            </ol>
          </details>
        ))}
        {!papers.length && <p className="py-4">Nobody has sent answers yet.</p>}
      </div>

      <details><summary className="focus-ring cursor-pointer py-2 font-semibold">Delete this assessment</summary>
        <ActionForm action={removeAssessment} label="Delete for good" className="space-y-3 mt-3"><input type="hidden" name="programme" value={subject} /><input type="hidden" name="id" value={a.id} /><input type="hidden" name="title" value={a.title} /><label className="label">This also deletes every answer sent. Type the title to confirm<input name="typed" required className="field" /></label></ActionForm>
      </details>
    </div></div>
  );
}
