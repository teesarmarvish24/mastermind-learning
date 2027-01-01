import type { Metadata } from "next";
import Link from "next/link";
import AssessmentList from "@/components/AssessmentList";
import PlanTag from "@/components/PlanTag";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { showDay, showTime, today } from "@/lib/days";
import { assessmentState, loadAssessments, loadClasses, loadCourses, loadDone, loadOutline, student } from "@/lib/learning";
import { PLAN_NAMES } from "@/lib/plans";
import CourseSearch from "./CourseSearch";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
type Asked = { id: string; body: string; answer: string | null; lesson_title: string; course_id: string; lesson_id: string };

export default async function PortalPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params, { supabase, user, owner, plan, home, subject } = await student(site);
  const list = await loadCourses(supabase, subject), ids = list.map((c) => c.id);
  const [news, classes, done, outline, assessments, asked, minutes, scores] = await Promise.all([
    supabase.from("announcements").select("id, title, body, created_at").eq("programme", subject).order("created_at", { ascending: false }).limit(3),
    loadClasses(supabase, ids), loadDone(supabase, user.id), loadOutline(supabase), loadAssessments(supabase, ids),
    supabase.rpc("my_questions", { which: subject }), supabase.rpc("my_minutes", { which: subject }),
    supabase.from("quiz_attempts").select("lesson_id, score, total").eq("user_id", user.id),
  ]);
  const failed = news.error ?? asked.error ?? minutes.error ?? scores.error;
  if (failed || !news.data || !scores.data) throw new Error("Could not load the account", { cause: failed });
  const courses = list.map((c) => {
    const lessons = outline.filter((l) => l.course_id === c.id), open = lessons.filter((l) => l.open);
    return { ...c, lessons, open, next: open.find((l) => !done.has(l.id)), finished: lessons.filter((l) => done.has(l.id)).length, locked: lessons.find((l) => !l.open) };
  });
  const lessons = courses.flatMap((c) => c.lessons), mine = scores.data.filter((s) => lessons.some((l) => l.id === s.lesson_id)), outOf = mine.reduce((t, s) => t + s.total, 0);
  const lab = site === "simulation-mastery", name = (user.user_metadata?.full_name as string | undefined)?.split(" ")[0];
  // Carry on where there is already progress; otherwise begin with the first course that can be opened
  const carryOn = [...courses].sort((a, b) => Number(b.finished > 0) - Number(a.finished > 0)).find((c) => c.next), due = assessments.filter((a) => assessmentState(a).can);
  const time = minutes.data as number, figures: [string, string][] = [["Lessons finished", lessons.length ? `${courses.reduce((t, c) => t + c.finished, 0)} of ${lessons.length}` : "None yet"], ["Quiz average", outOf ? `${Math.round((100 * mine.reduce((t, s) => t + s.score, 0)) / outOf)}%` : "None yet"], ["Time in lessons", time >= 60 ? `${Math.floor(time / 60)} h ${time % 60} min` : `${time} min`]];
  const group = lab && plan !== "free" && process.env.ANSYS_WHATSAPP_GROUP_URL;

  const start = carryOn?.next && <Link href={`${home}/${carryOn.id}/${carryOn.next.id}`} className="btn focus-ring max-w-full"><span className="truncate">{carryOn.finished ? "Continue" : "Start"}: {carryOn.next.title}</span></Link>;
  const planLine = !owner && <p>Plan: <strong>{PLAN_NAMES[plan]}</strong>{plan !== "premium" && <Link href={`/${site}/plans`} className="focus-ring plain-link ml-4 inline-block py-2">See plans</Link>}</p>;
  const numbers = <dl className={`grid grid-cols-3 ${lab ? "border-y border-white/20 divide-x divide-white/20" : "gap-4"}`}>{figures.map(([what, v]) => <div key={what} className={lab ? "py-4 px-3 first:pl-0 sm:px-6" : ""}><dt className="text-sm text-navy-200">{what}</dt><dd className="font-display text-xl sm:text-3xl mt-1 tabular-nums">{v}</dd></div>)}</dl>;
  const timetable = <section className="panel"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} home={home} /></section>;
  const tests = assessments.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Assessments</h2><AssessmentList items={assessments} home={home} /></section>;
  const questions = (asked.data as Asked[]).length > 0 && <section className="panel"><h2 className="title-mid mb-2">Questions you asked</h2><ul className="divide-y divide-navy-200">{(asked.data as Asked[]).map((q) => <li key={q.id}><Link href={`${home}/${q.course_id}/${q.lesson_id}`} className="focus-ring group block py-4"><span className="block text-sm text-navy-700">{q.lesson_title}</span><span className="font-semibold break-words group-hover:underline underline-offset-4">{q.body.slice(0, 140)}</span><span className={`block ${q.answer ? "text-accent font-semibold" : "text-navy-700"}`}>{q.answer ? "Answered" : "Waiting for an answer"}</span></Link></li>)}</ul></section>;
  const posts = news.data.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Announcements</h2><ul className="divide-y divide-navy-200">{news.data.map((n) => <li key={n.id} className="py-4 break-words"><p className="text-sm text-navy-700">{showTime(n.created_at)}</p><p className="font-semibold">{n.title}</p>{n.body && <p className="whitespace-pre-line mt-1">{n.body}</p>}</li>)}</ul></section>;
  const search = lessons.length > 5 && <CourseSearch lessons={courses.flatMap((c) => c.lessons.map((l) => ({ id: l.id, title: l.title, course: c.title, href: `${home}/${c.id}/${l.id}` })))} />;
  const draft = (c: { published: boolean }) => !c.published && <span className="font-sans text-sm font-normal text-navy-700 ml-3">draft</span>;
  const manage = owner && <Link href={`/${site}/manage`} className="focus-ring btn btn-plain">Run this site</Link>;

  // Simulation Mastery: the modules in order, like stations on a bench
  if (lab) return (
    <>
      <div className="on-navy relative"><div aria-hidden="true" className="grid-lines absolute inset-0 opacity-50" />
        <div className="wrap relative pt-10 pb-8 lg:pt-14"><div className="flex flex-wrap items-start justify-between gap-5 mb-8"><div><h1 className="title-page">{name ? `${name}’s training` : "My training"}</h1><div className="mt-2 text-navy-100">{planLine}</div></div><div className="flex flex-wrap gap-3 max-w-full">{start}{manage}</div></div>{numbers}</div>
      </div>
      <div className="wrap py-8 lg:py-12 space-y-8">
        <ol className="border-t-2 border-navy-900">
          {courses.map((c, i) => (
            <li key={c.id} className="grid sm:grid-cols-[4rem_1fr] lg:grid-cols-[6rem_1fr_18rem] gap-x-6 gap-y-4 py-7 border-b border-navy-300 items-start">
              <span aria-hidden="true" className="font-display font-bold text-4xl lg:text-6xl leading-none text-navy-300 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0"><h2 className="title-small lg:!text-3xl break-words"><Link href={`${home}/${c.id}`} className="focus-ring hover:underline underline-offset-4">{c.title}</Link>{draft(c)}</h2>{c.summary && <p className="mt-2 text-navy-800 max-w-[42rem] break-words">{c.summary}</p>}</div>
              <div className="sm:col-start-2 lg:col-start-auto"><ProgressBar done={c.finished} total={c.lessons.length} />{!c.open.length && c.locked && <p className="mt-3"><PlanTag plan={c.locked.plan} /> <span className="text-navy-800">opens these lessons.</span></p>}</div>
            </li>
          ))}
          {!courses.length && <li className="py-7">No module has been published yet.</li>}
        </ol>
        <div className="grid lg:grid-cols-2 gap-8 items-start"><div className="space-y-8 min-w-0">{timetable}{tests}</div><div className="space-y-8 min-w-0">{questions}{posts}{search}{group && <p className="panel"><a href={group} target="_blank" rel="noopener noreferrer" className="focus-ring plain-link">Join the class WhatsApp group</a></p>}</div></div>
      </div>
    </>
  );

  // Learning: what matters today, written on the board
  return (
    <>
      <div className="on-navy relative"><div aria-hidden="true" className="chalk-lines absolute inset-0 opacity-60" />
        <div className="wrap relative pt-10 pb-10 lg:pt-14 grid lg:grid-cols-[7fr_5fr] gap-x-14 gap-y-8 items-end">
          <div className="min-w-0"><p className="text-navy-100 text-lg">{showDay(today(), { weekday: "long", day: "numeric", month: "long" })}</p><h1 className="title-page mt-1">{name ? `Hello, ${name}` : "Hello"}</h1>
            <p className="text-xl mt-4 max-w-[34rem]">{due.length ? <>You have {due.length === 1 ? "an assessment" : `${due.length} assessments`} to take. <Link href={`${home}/assessment/${due[0].id}`} className="focus-ring plain-link">Open {due.length === 1 ? "it" : "the first"}</Link></> : carryOn ? `Next up is ${carryOn.title}.` : courses.some((c) => c.locked) ? "Your plan shows every course. Move up to open the lessons." : lessons.length ? "You have finished every lesson that is open to you." : "Your first course is being prepared."}</p>
            <div className="flex flex-wrap gap-3 mt-7">{start}{manage}</div></div>
          <div className="space-y-4">{numbers}<div className="text-navy-100">{planLine}</div></div>
        </div>
      </div>
      <div className="wrap py-8 lg:py-12 grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          {timetable}
          <section><h2 className="title-mid mb-5">My courses</h2>
            {!courses.length && <p className="panel">No course has been published yet. Until then, the planner and flashcards are ready to use.</p>}
            <ul className="grid sm:grid-cols-2 gap-5">{courses.map((c) => <li key={c.id} className="panel sm:!p-7 flex flex-col min-w-0"><h3 className="title-small break-words"><Link href={`${home}/${c.id}`} className="focus-ring hover:underline underline-offset-4">{c.title}</Link>{draft(c)}</h3>{c.summary && <p className="text-navy-800 mt-1.5 break-words line-clamp-3">{c.summary}</p>}<div className="mt-auto pt-5">{c.open.length || !c.locked ? <ProgressBar done={c.finished} total={c.lessons.length} /> : <p><PlanTag plan={c.locked.plan} /> <span className="text-navy-800">opens these lessons.</span></p>}</div></li>)}</ul>
          </section>
          {search}
        </div>
        <div className="space-y-8 min-w-0">{tests}{questions}{posts}</div>
      </div>
    </>
  );
}
