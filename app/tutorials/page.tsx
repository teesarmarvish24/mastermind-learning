import type { Metadata } from "next";
import Link from "next/link";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { showTime } from "@/lib/days";
import { learningVisitor, loadClasses, loadDone } from "@/lib/learning";
import CourseSearch from "./CourseSearch";

export const metadata: Metadata = { title: "Tutorials | Mastermind Learning", robots: { index: false } };

export default async function TutorialsPage() {
  const { supabase, user, role } = await learningVisitor("/tutorials");
  if (role === null) return (
    <div className="max-w-2xl mx-auto px-5 py-12"><div className="panel">
      <h1 className="title-big">Tutorials</h1>
      <p className="text-lg mt-4 leading-relaxed">Tutorials are for enrolled students. If you are enrolled, open the join link your tutor sent you while you are logged in. If you would like to enrol, <Link href="/learning#tutoring" className="focus-ring plain-link">send us a message</Link>.</p>
    </div></div>
  );
  const [courses, news, classes, done] = await Promise.all([
    supabase.from("courses").select("id, title, summary, published, course_lessons(id, title, position, created_at)").order("created_at"),
    supabase.from("announcements").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(5),
    loadClasses(supabase),
    loadDone(supabase, user.id),
  ]);
  if (courses.error || news.error) throw new Error("Could not load courses", { cause: courses.error ?? news.error });
  const list = courses.data.map((c) => ({ ...c, lessons: [...c.course_lessons].sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at)) }));

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="title-big">Tutorials</h1>
        {role === "owner" && <Link href="/tutorials/manage" className="focus-ring btn btn-navy">Manage tutorials</Link>}
      </div>
      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="space-y-8">
          <section className="panel">
            <h2 className="title-mid mb-5">Your courses</h2>
            {!list.length && <p>You’re in. No course has been published yet, so check back soon.</p>}
            <ul className="divide-y divide-navy-200">
              {list.map((c) => {
                const next = c.lessons.find((l) => !done.has(l.id)), finished = c.lessons.filter((l) => done.has(l.id)).length;
                return (
                  <li key={c.id} className="py-6 first:pt-0 last:pb-0">
                    <h3 className="title-small break-words"><Link href={`/tutorials/${c.id}`} className="focus-ring hover:underline underline-offset-4">{c.title}</Link>{!c.published && <span className="font-sans text-sm font-normal text-navy-700 ml-3">draft</span>}</h3>
                    {c.summary && <p className="text-navy-800 mt-1.5 break-words">{c.summary}</p>}
                    {c.lessons.length > 0 && <div className="mt-4 max-w-sm"><ProgressBar done={finished} total={c.lessons.length} /></div>}
                    {next && <Link href={`/tutorials/${c.id}/${next.id}`} className="focus-ring btn btn-navy mt-5 max-w-full"><span className="truncate">{finished ? "Continue" : "Start"}: {next.title}</span></Link>}
                  </li>
                );
              })}
            </ul>
          </section>
          {list.some((c) => c.lessons.length) && <CourseSearch lessons={list.flatMap((c) => c.lessons.map((l) => ({ id: l.id, title: l.title, course: c.title, href: `/tutorials/${c.id}/${l.id}` })))} />}
        </div>
        <div className="space-y-8">
          <section className="panel"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} /></section>
          {news.data.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Announcements</h2><ul className="divide-y divide-navy-200">{news.data.map((n) => <li key={n.id} className="py-4 break-words"><p className="text-sm text-navy-700">{showTime(n.created_at)}</p><p className="font-semibold">{n.title}</p>{n.body && <p className="whitespace-pre-line mt-1">{n.body}</p>}</li>)}</ul></section>}
        </div>
      </div>
    </div>
  );
}
