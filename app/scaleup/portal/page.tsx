import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import ClientFrame from "@/components/ClientFrame";
import Locked from "@/components/Locked";
import StageLadder from "@/components/StageLadder";
import Tasks from "@/components/Tasks";
import { businessVisitor, isOver, MEETING, type Diagnosis, type Meeting, type Task } from "@/lib/business";
import { showTime } from "@/lib/days";
import { diagnose } from "@/lib/diagnosis";
import { GROWTH, nextStage } from "@/lib/growth";
import { includes, PLAN_NAMES } from "@/lib/plans";
import { saveBusiness } from "./actions";

export const metadata: Metadata = { title: "My business", robots: { index: false } };
const details = (name = "", sells = "") => <><label className="label">Business name<input name="name" required maxLength={120} defaultValue={name} autoComplete="organization" className="field" /></label><label className="label">What do you sell or do?<input name="sells" required maxLength={200} defaultValue={sells} className="field" /></label></>;

export default async function BusinessPage() {
  const { supabase, business, owner } = await businessVisitor("/scaleup/portal");
  const manage = owner && <Link href="/scaleup/manage" className="focus-ring btn btn-plain">Run this site</Link>;
  if (!business) return (
    <div className="max-w-[44rem] mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <h1 className="title-page">Add your business</h1><p className="text-lg text-navy-800 mt-4 mb-8">Then answer ten questions to see what to fix first. Both are free.</p>
      <div className="panel"><ActionForm action={saveBusiness} label="Continue" className="space-y-5">{details()}</ActionForm></div>{manage && <p className="mt-6">{manage}</p>}
    </div>
  );
  const premium = includes(business.plan, "premium");
  const [checks, tasks, advice, meetings, last] = await Promise.all([
    supabase.from("business_diagnoses").select("id, answers, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(1),
    supabase.from("business_tasks").select("id, title, done, stage").eq("business_id", business.id).order("created_at").limit(200),
    premium ? supabase.from("business_advice").select("id, body, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(20) : { data: [], error: null },
    supabase.from("meetings").select(MEETING).eq("business_id", business.id).eq("cancelled", false).order("starts_at", { ascending: false }).limit(5),
    supabase.from("business_messages").select("from_scaleup, body, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(1),
  ]);
  const failed = checks.error ?? tasks.error ?? advice.error ?? meetings.error ?? last.error;
  if (failed) throw new Error("Could not load the business", { cause: failed });
  const latest = checks.data?.[0] as Diagnosis | undefined, result = latest && diagnose(latest.answers), stage = GROWTH[business.stage], after = nextStage(business.stage);
  const all = tasks.data as Task[], checklist = all.filter((t) => t.stage === business.stage), own = all.filter((t) => !t.stage), meeting = (meetings.data as Meeting[]).filter((m) => !isOver(m)).at(-1), message = last.data?.[0];

  return (
    <ClientFrame here="/scaleup/portal" name={business.name}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8"><div className="min-w-0"><h1 className="title-big break-words lg:sr-only">{business.name}</h1><p className="text-lg">Plan: <strong>{PLAN_NAMES[business.plan]}</strong>{!premium && <Link href="/scaleup/plans" className="focus-ring plain-link ml-4 inline-block py-2">See plans</Link>}</p></div>{manage}</div>
      <section aria-labelledby="stage" className="grid xl:grid-cols-[1fr_1.1fr] gap-8 xl:gap-12 items-end">
        <div><p className="text-navy-700">Where your business is now</p><h2 id="stage" className="title-page">{stage.name}</h2><p className="text-xl mt-3">{stage.text}</p>{after && <p className="mt-4 text-navy-800">Next is <strong>{GROWTH[after].name}</strong>. {GROWTH[after].text} We move you on together, when this stage holds.</p>}</div>
        <StageLadder now={business.stage} />
      </section>
      <div className="grid xl:grid-cols-[6fr_5fr] gap-8 items-start mt-10">
        <div className="space-y-8 min-w-0">
          <section className="panel"><h2 className="title-mid mb-4">Before you move on</h2>{checklist.length ? <Tasks tasks={checklist} business={business.id} checklist /> : <p>We will add the checklist for this stage.</p>}</section>
          <section className="panel"><h2 className="title-mid mb-5">Your own to-do list</h2><Tasks tasks={own} business={business.id} /></section>
        </div>
        <div className="space-y-8 min-w-0">
          <section className="on-navy rounded-xl p-6 sm:p-9">
            {result && latest ? <><p className="text-navy-100">What limits you now</p><h2 className="title-big mt-1">{result.limit.name}</h2>{result.first[0] && <p className="text-lg mt-3">Fix first: {result.first[0].area.toLowerCase()}.</p>}<Link href={`/scaleup/portal/diagnosis/${latest.id}`} className="btn focus-ring mt-6">Read the report</Link></>
              : <><h2 className="title-mid">Find what holds your business back</h2><p className="text-navy-100 mt-3">Ten questions about your customers, money, work and people. You get a report straight away.</p><Link href="/scaleup/portal/diagnosis" className="btn focus-ring mt-6">Start the diagnosis</Link></>}
          </section>
          <section className="panel"><h2 className="title-mid mb-3">Meeting</h2>{meeting ? <><p className="text-lg"><strong>{showTime(meeting.starts_at)}</strong>, {meeting.minutes} minutes</p><a href={meeting.join_url} target="_blank" rel="noopener noreferrer" className="btn btn-navy focus-ring mt-4">Join the meeting</a></> : <><p>Talk it through with us online, at a time that suits you.</p><Link href="/scaleup/portal/meetings" className="btn btn-navy focus-ring mt-4">Choose a time</Link></>}</section>
          <section className="panel"><h2 className="title-mid mb-3">Questions</h2>{message ? <><p className="text-sm text-navy-700">{message.from_scaleup ? "ScaleUp replied" : "You wrote"}, {showTime(message.created_at)}</p><p className="mt-1 break-words line-clamp-3">{message.body}</p></> : <p>Stuck on something? Ask us, and the reply comes back here.</p>}<Link href="/scaleup/portal/questions" className="focus-ring plain-link inline-block py-2 mt-2">{message ? "Open the conversation" : "Ask a question"}</Link></section>
          <section className="panel"><h2 className="title-mid mb-5">Our written plan for you</h2>
            {premium ? advice.data?.length ? <ul className="divide-y divide-navy-200">{advice.data.map((a) => <li key={a.id} className="py-4 first:pt-0"><p className="text-sm text-navy-700">{showTime(a.created_at)}</p><p className="text-lg whitespace-pre-line break-words mt-1">{a.body}</p></li>)}</ul> : <p>It will appear here after your next diagnosis.</p> : <Locked plan="premium" site="scaleup">We read your diagnosis and write down what we would do next.</Locked>}
          </section>
          <details className="panel"><summary className="focus-ring cursor-pointer font-semibold py-1">Change the business name or description</summary><ActionForm action={saveBusiness} label="Save" className="space-y-5 mt-5">{details(business.name, business.sells)}</ActionForm></details>
        </div>
      </div>
    </ClientFrame>
  );
}
