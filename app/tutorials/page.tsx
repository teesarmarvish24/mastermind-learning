import type { Metadata } from "next";
import Link from "next/link";
import AssessmentList from "@/components/AssessmentList";
import PlanTag from "@/components/PlanTag";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { showTime } from "@/lib/days";
import { learningVisitor, loadAssessments, loadClasses, loadDone, loadOutline, type Subject } from "@/lib/learning";
import { PLAN_NAMES, PLANS } from "@/lib/plans";
import CourseSearch from "./CourseSearch";

export const metadata: Metadata = { title: "My courses | Mastermind Learning", robots: { index: false } };
const SUBJECTS: [Subject, string][] = [["learning", "Tutorials"], ["simulation", "Ansys training"]];

export default async function TutorialsPage() {
  const { supabase, user, role, plans } = await learningVisitor("/tutorials");
  const [courses, news, classes, done, lessons, assessments] = await Promise.all([
    supabase.from("courses").select("id, title, summary, published, programme").order("created_at"),
    supabase.from("announcements").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(5),
    loadClasses(supabase), loadDone(supabase, user.id), loadOutline(supabase), loadAssessments(supabase),
  ]);
  if (courses.error || news.error) throw new Error("Could not load courses", { cause: courses.error ?? news.error });
  const list = courses.data.map((c) => ({ ...c, lessons: lessons.filter((l) => l.course_id === c.id) }));
  // The subject a person has paid for comes first
  const order = [...SUBJECTS].sort((a, b) => PLANS.indexOf(plans[b[0]]) - PLANS.indexOf(plans[a[0]]));
  const group = plans.simulation !== "free" && process.env.ANSYS_WHATSAPP_GROUP_URL;

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="title-big">My courses</h1>
        {role === "owner" && <Link href="/tutorials/manage" className="focus-ring btn btn-navy">Manage tutorials</Link>}
      </div>
      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="space-y-8">
          {order.map(([subject, name]) => {
            const mine = list.filter((c) => c.programme === subject);
            return (
              <section key={subject} className="panel">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-6"><h2 className="title-mid">{name}</h2>{role !== "owner" && <p>Plan: <strong>{PLAN_NAMES[plans[subject]]}</strong>{plans[subject] !== "premium" && <Link href={`/plans/${subject}`} className="focus-ring plain-link ml-4 inline-block py-2">See plans</Link>}</p>}</div>
                {!mine.length && <p>No course has been published here yet.</p>}
                <ul className="divide-y divide-navy-200">
                  {mine.map((c) => {
                    const open = c.lessons.filter((l) => l.open), next = open.find((l) => !done.has(l.id)), finished = c.lessons.filter((l) => done.has(l.id)).length, locked = c.lessons.find((l) => !l.open);
                    return (
                      <li key={c.id} className="py-6 first:pt-0 last:pb-0">
                        <h3 className="title-small break-words"><Link href={`/tutorials/${c.id}`} className="focus-ring hover:underline underline-offset-4">{c.title}</Link>{!c.published && <span className="font-sans text-sm font-normal text-navy-700 ml-3">draft</span>}</h3>
                        {c.summary && <p className="text-navy-800 mt-1.5 break-words">{c.summary}</p>}
                        {open.length > 0 && <div className="mt-4 max-w-sm"><ProgressBar done={finished} total={c.lessons.length} /></div>}
                        {next ? <Link href={`/tutorials/${c.id}/${next.id}`} className="focus-ring btn btn-navy mt-5 max-w-full"><span className="truncate">{finished ? "Continue" : "Start"}: {next.title}</span></Link>
                          : !open.length && locked && <p className="mt-4"><PlanTag plan={locked.plan} /> <span className="text-navy-800">opens these lessons.</span></p>}
                      </li>
                    );
                  })}
                </ul>
                {subject === "simulation" && group && <p className="mt-6 pt-6 border-t border-navy-200"><a href={group} target="_blank" rel="noopener noreferrer" className="focus-ring plain-link">Join the class WhatsApp group</a></p>}
              </section>
            );
          })}
          {lessons.length > 0 && <CourseSearch lessons={list.flatMap((c) => c.lessons.map((l) => ({ id: l.id, title: l.title, course: c.title, href: `/tutorials/${c.id}/${l.id}` })))} />}
        </div>
        <div className="space-y-8">
          <section className="panel"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} /></section>
          {assessments.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Assessments</h2><AssessmentList items={assessments} /></section>}
          {news.data.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Announcements</h2><ul className="divide-y divide-navy-200">{news.data.map((n) => <li key={n.id} className="py-4 break-words"><p className="text-sm text-navy-700">{showTime(n.created_at)}</p><p className="font-semibold">{n.title}</p>{n.body && <p className="whitespace-pre-line mt-1">{n.body}</p>}</li>)}</ul></section>}
        </div>
      </div>
    </div>
  );
}
