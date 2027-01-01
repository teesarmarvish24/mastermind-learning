import type { Metadata } from "next";
import Link from "next/link";
import { loadClasses, requireOwner } from "@/lib/learning";
import { showTime } from "@/lib/days";
import { addAnnouncement, addClass, answerQuestion, cancelClass, closeJoinLink, createCourse, createJoinLink, removeAnnouncement } from "./actions";
import ActionForm from "./ActionForm";
import CopyLink from "./CopyLink";

export const metadata: Metadata = { title: "Manage tutorials | Mastermind Learning", robots: { index: false } };
const input = "w-full rounded-md border-[1.5px] border-navy-200 px-3.5 py-2.5 text-navy-900";
const day = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function ManagePage() {
  const { supabase } = await requireOwner();
  const now = new Date().toISOString();
  const [courses, links, students, questions, news, classes] = await Promise.all([
    supabase.from("courses").select("id, title, published, course_lessons(count)").order("created_at", { ascending: false }),
    supabase.from("learning_join_links").select("id, code, uses, max_uses, expires_at").eq("active", true).gt("expires_at", now).order("created_at", { ascending: false }),
    supabase.rpc("list_student_progress"),
    supabase.rpc("list_open_questions"),
    supabase.from("announcements").select("id, title, created_at").order("created_at", { ascending: false }).limit(20),
    loadClasses(supabase),
  ]);
  if (courses.error || links.error || students.error || questions.error || news.error) throw new Error("Could not load the tutorials manager");
  const people = students.data as { full_name: string | null; email: string; joined_at: string; lessons_done: number; quiz_percent: number | null; last_active: string | null }[];
  const open = questions.data as { id: string; body: string; created_at: string; asked_by: string; lesson_title: string; course_id: string; lesson_id: string }[];

  return (
    <div className="max-w-5xl mx-auto sm:px-8 sm:py-12"><div className="panel">
      <Link href="/tutorials" className="focus-ring text-sm text-navy-600 underline">Back to tutorials</Link>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mt-4 mb-10">Manage tutorials</h1>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Questions to answer ({open.length})</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200">
          {open.map((q) => (
            <li key={q.id} className="py-5">
              <p className="text-sm text-navy-700">{q.asked_by}, {day(q.created_at)}, on <Link href={`/tutorials/${q.course_id}/${q.lesson_id}`} className="focus-ring underline">{q.lesson_title}</Link></p>
              <p className="whitespace-pre-line break-words my-2">{q.body}</p>
              <ActionForm action={answerQuestion} label="Send answer" className="space-y-3">
                <input type="hidden" name="id" value={q.id} />
                <label className="block text-sm font-semibold text-navy-700">Your answer<textarea name="answer" rows={3} required maxLength={4000} className={`${input} mt-1.5 font-normal`} /></label>
              </ActionForm>
            </li>
          ))}
          {!open.length && <li className="py-4 text-navy-600">No questions are waiting.</li>}
        </ul>
      </section>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Live classes</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {classes.map((c) => (
            <li key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-x-4">
              <span className="min-w-0 break-words"><span className="font-semibold">{showTime(c.starts_at)}</span> {c.title} <span className="text-sm text-navy-700">({courses.data.find((x) => x.id === c.course_id)?.title}, {c.minutes} minutes)</span></span>
              {c.cancelled ? <span className="text-sm text-navy-700 py-2">Cancelled</span> : <ActionForm action={cancelClass} label="Cancel class" quiet><input type="hidden" name="id" value={c.id} /></ActionForm>}
            </li>
          ))}
          {!classes.length && <li className="py-4 text-navy-600">No classes are planned.</li>}
        </ul>
        {courses.data.length > 0 ? (
          <ActionForm action={addClass} label="Add class" clear className="grid sm:grid-cols-2 gap-4 max-w-2xl [&>button]:justify-self-start">
            <label className="text-sm font-semibold text-navy-700">Course<select name="course_id" required className={`${input} mt-1.5 font-normal`}>{courses.data.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
            <label className="text-sm font-semibold text-navy-700">Class title<input name="title" required maxLength={160} className={`${input} mt-1.5 font-normal`} /></label>
            <label className="text-sm font-semibold text-navy-700">Starts (Lagos time)<input name="starts_at" type="datetime-local" required className={`${input} mt-1.5 font-normal`} /></label>
            <label className="text-sm font-semibold text-navy-700">Minutes<input name="minutes" type="number" min={10} max={480} defaultValue={60} required className={`${input} mt-1.5 font-normal`} /></label>
            <label className="text-sm font-semibold text-navy-700 sm:col-span-2">Meeting link (Zoom, Google Meet or Teams)<input name="join_url" type="url" required maxLength={500} placeholder="https://" className={`${input} mt-1.5 font-normal`} /></label>
          </ActionForm>
        ) : <p className="text-navy-700">Create a course first, then you can plan its classes.</p>}
      </section>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Announcements</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {news.data.map((n) => (
            <li key={n.id} className="py-2 flex flex-wrap items-center justify-between gap-x-4">
              <span className="min-w-0 break-words">{n.title} <span className="text-sm text-navy-700">{day(n.created_at)}</span></span>
              <ActionForm action={removeAnnouncement} label="Remove" quiet><input type="hidden" name="id" value={n.id} /></ActionForm>
            </li>
          ))}
          {!news.data.length && <li className="py-4 text-navy-600">Nothing posted yet.</li>}
        </ul>
        <ActionForm action={addAnnouncement} label="Post to all students" clear className="space-y-4 max-w-2xl">
          <label className="block text-sm font-semibold text-navy-700">Title<input name="title" required maxLength={160} className={`${input} mt-1.5 font-normal`} /></label>
          <label className="block text-sm font-semibold text-navy-700">Message (optional)<textarea name="body" rows={3} maxLength={2000} className={`${input} mt-1.5 font-normal`} /></label>
        </ActionForm>
      </section>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Courses</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {courses.data.map((c) => (
            <li key={c.id}>
              <Link href={`/tutorials/manage/${c.id}`} className="focus-ring flex justify-between gap-4 py-4">
                <span className="font-semibold text-navy-900 min-w-0 break-words">{c.title}</span>
                <span className="text-sm text-navy-600 shrink-0">{c.course_lessons[0].count} {c.course_lessons[0].count === 1 ? "lesson" : "lessons"}, {c.published ? "published" : "draft"}</span>
              </Link>
            </li>
          ))}
          {!courses.data.length && <li className="py-4 text-navy-600">No courses yet. Name your first one below.</li>}
        </ul>
        <ActionForm action={createCourse} label="Create course" className="flex flex-wrap items-end gap-3">
          <label className="grow max-w-md text-sm font-semibold text-navy-700">New course title
            <input name="title" required maxLength={120} className={`${input} mt-1.5 font-normal`} />
          </label>
        </ActionForm>
      </section>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-2">Join links</h2>
        <p className="text-navy-600 mb-4 max-w-2xl">Send a link only to your enrolled students. Each one works for 30 days or until its places are used.</p>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {links.data.map((l) => (
            <li key={l.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-navy-900">{l.uses} of {l.max_uses} places used, until {day(l.expires_at)}</span>
              <span className="flex items-center gap-2">
                <CopyLink path={`/join/${l.code}`} />
                <ActionForm action={closeJoinLink} label="Close link" quiet><input type="hidden" name="id" value={l.id} /></ActionForm>
              </span>
            </li>
          ))}
          {!links.data.length && <li className="py-4 text-navy-600">No open links.</li>}
        </ul>
        <ActionForm action={createJoinLink} label="Create join link" className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold text-navy-700">Number of students
            <input name="max_uses" type="number" min={1} max={500} defaultValue={30} required className={`${input} mt-1.5 font-normal`} />
          </label>
        </ActionForm>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Students ({people.length})</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200">
          {people.map((s) => (
            <li key={s.email} className="py-3 flex flex-wrap justify-between gap-x-4 text-navy-900">
              <span className="min-w-0 break-words">{s.full_name || "No name given"} <span className="text-navy-600 text-sm break-all">{s.email}</span></span>
              <span className="text-sm text-navy-700">{s.lessons_done} {s.lessons_done === 1 ? "lesson" : "lessons"} finished, {s.quiz_percent === null ? "no quiz yet" : `${s.quiz_percent}% in quizzes`}, {s.last_active ? `last active ${day(s.last_active)}` : `joined ${day(s.joined_at)}`}</span>
            </li>
          ))}
          {!people.length && <li className="py-4 text-navy-600">Nobody yet.</li>}
        </ul>
      </section>
    </div></div>
  );
}
