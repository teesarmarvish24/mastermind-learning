import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { addAdvice, moveStage, removeAdvice, setBusinessPlan } from "@/app/scaleup/portal/actions";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import Conversation from "@/components/Conversation";
import PlanSelect from "@/components/PlanSelect";
import StageLadder from "@/components/StageLadder";
import Tasks from "@/components/Tasks";
import { loadMessages, type Business, type Diagnosis, type Task } from "@/lib/business";
import { showTime } from "@/lib/days";
import { diagnose, QUESTIONS } from "@/lib/diagnosis";
import { GROWTH, STAGES } from "@/lib/growth";
import { requireOwner } from "@/lib/learning";

export const metadata: Metadata = { title: "Business", robots: { index: false } };

export default async function ManageBusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { supabase } = await requireOwner(`/scaleup/manage/${id}`);
  if (!z.uuid().safeParse(id).success) notFound();
  const [found, checks, tasks, advice, messages] = await Promise.all([
    supabase.from("businesses").select("id, user_id, name, sells, plan, stage").eq("id", id).maybeSingle(),
    supabase.from("business_diagnoses").select("id, answers, created_at").eq("business_id", id).order("created_at", { ascending: false }).limit(20),
    supabase.from("business_tasks").select("id, title, done, stage").eq("business_id", id).order("created_at").limit(200),
    supabase.from("business_advice").select("id, body, created_at").eq("business_id", id).order("created_at", { ascending: false }).limit(50),
    loadMessages(supabase, id),
  ]);
  const failed = found.error ?? checks.error ?? tasks.error ?? advice.error;
  if (failed || !advice.data) throw new Error("Could not load the business", { cause: failed });
  if (!found.data) notFound();
  const b = found.data as Business & { user_id: string }, list = checks.data as Diagnosis[], latest = list[0], result = latest && diagnose(latest.answers), all = tasks.data as Task[];
  return (
    <div className="wrap py-8 lg:py-12">
      <AdminNav site="scaleup" here="business" />
      <Link href="/scaleup/manage" className="focus-ring underline underline-offset-4 inline-block py-2">All businesses</Link>
      <div className="flex flex-wrap items-end justify-between gap-4 mt-2 mb-8"><div className="min-w-0"><h1 className="title-big break-words">{b.name}</h1><p className="text-lg mt-2 break-words">{b.sells}</p></div><Link href={`/scaleup/manage/${id}/diagnosis`} className="btn btn-navy focus-ring">Diagnose this business</Link></div>
      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          <section className="panel"><h2 className="title-mid mb-5">Growth stage</h2><StageLadder now={b.stage} /><ActionForm action={moveStage} label="Move to this stage" done="Moved. Its checklist is in their account." className="flex flex-wrap items-end gap-3 mt-6"><input type="hidden" name="business" value={id} /><label className="label">Stage<select name="new_stage" defaultValue={b.stage} className="field">{STAGES.map((s) => <option key={s} value={s}>{GROWTH[s].name}</option>)}</select></label></ActionForm>
            <h3 className="font-semibold mt-7 mb-2">Checklist for {GROWTH[b.stage].name}</h3><Tasks tasks={all.filter((t) => t.stage === b.stage)} business={id} checklist /></section>
          <section className="panel"><h2 className="title-mid mb-5">Questions</h2><Conversation messages={messages} business={id} asScaleUp /></section>
          <section className="panel"><h2 className="title-mid mb-4">Diagnosis</h2>
            {result ? <><p className="text-lg">{result.score} of 100. What limits them: <strong>{result.limit.name.toLowerCase()}</strong>.</p>
              <h3 className="font-semibold mt-6">The three telling questions</h3><ul className="mt-2 divide-y divide-navy-200">{result.parts.filter((p) => p.key).map((p) => <li key={p.number} className="py-4"><p className="text-navy-700">{p.number}. {QUESTIONS[p.number - 1].ask}</p><p className="font-semibold mt-1">{p.picked}</p>{p.said && <p className="whitespace-pre-line break-words mt-1">{p.said}</p>}</li>)}</ul>
              <h3 className="font-semibold mt-6">Reports</h3><ul>{list.map((d) => <li key={d.id}><Link href={`/scaleup/portal/diagnosis/${d.id}`} className="focus-ring plain-link inline-block py-2">{showTime(d.created_at)}</Link></li>)}</ul></> : <p>No diagnosis yet. You can ask the questions yourself, in person or on a call.</p>}
          </section>
          <section className="panel"><h2 className="title-mid mb-5">Their own to-do list</h2><Tasks tasks={all.filter((t) => !t.stage)} business={id} /></section>
        </div>
        <div className="space-y-8 min-w-0">
          <section className="panel"><h2 className="title-mid mb-5">Plan</h2><ActionForm action={setBusinessPlan} label="Save plan" className="flex flex-wrap items-end gap-3"><input type="hidden" name="person" value={b.user_id} /><PlanSelect name="new_plan" label="Plan" value={b.plan} /></ActionForm></section>
          <section className="panel"><h2 className="title-mid mb-5">Written plan</h2>
            <ActionForm action={addAdvice} label="Send plan" clear className="space-y-4"><input type="hidden" name="business_id" value={id} /><label className="label">What you would do next<textarea name="body" rows={5} required maxLength={4000} className="field" /></label>{b.plan !== "premium" && <p className="text-navy-700">They will see this once they are on Premium Pro.</p>}</ActionForm>
            <ul className="divide-y divide-navy-200 mt-4">{advice.data.map((a) => <li key={a.id} className="py-4"><p className="text-sm text-navy-700">{showTime(a.created_at)}</p><p className="whitespace-pre-line break-words">{a.body}</p><ActionForm action={removeAdvice} label="Remove" quiet><input type="hidden" name="id" value={a.id} /></ActionForm></li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  );
}
