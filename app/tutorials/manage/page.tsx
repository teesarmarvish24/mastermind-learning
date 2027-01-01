import type { Metadata } from "next";
import Link from "next/link";
import PlanSelect from "@/components/PlanSelect";
import { PLAN_NAMES, PROGRAMME_NAMES, type Plan, type Programme } from "@/lib/plans";
import { loadClasses, requireOwner } from "@/lib/learning";
import { showTime } from "@/lib/days";
import { addAnnouncement, addClass, answerQuestion, cancelClass, closeJoinLink, createCourse, createJoinLink, decideRequest, removeAnnouncement, setPlans } from "./actions";
import ActionForm from "./ActionForm";
import CopyLink from "./CopyLink";

export const metadata: Metadata = { title: "Manage tutorials | Mastermind Learning", robots: { index: false } };
const input = "w-full rounded-md border-[1.5px] border-navy-200 px-3.5 py-2.5 text-navy-900";
const day = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function ManagePage() {
  const { supabase } = await requireOwner();
  const now = new Date().toISOString();
  const [courses, links, students, questions, news, classes, requests] = await Promise.all([
    supabase.from("courses").select("id, title, published, programme, course_lessons(count)").order("created_at", { ascending: false }),
    supabase.from("learning_join_links").select("id, code, uses, max_uses, expires_at, programme, plan").eq("active", true).gt("expires_at", now).order("created_at", { ascending: false }),
    supabase.rpc("list_student_progress"),
    supabase.rpc("list_open_questions"),
    supabase.from("announcements").select("id, title, created_at").order("created_at", { ascending: false }).limit(20),
    loadClasses(supabase),
    supabase.rpc("list_plan_requests"),
  ]);
  if (courses.error || links.error || students.error || questions.error || news.error || requests.error) throw new Error("Could not load the tutorials manager");
  const people = students.data as { user_id: string; learning: Plan; simulation: Plan; minutes: number; full_name: string | null; email: string; joined_at: string; lessons_done: number; quiz_percent: number | null; last_active: string | null }[];
  const open = questions.data as { id: string; body: string; created_at: string; asked_by: string; lesson_title: string; course_id: string; lesson_id: string }[];
  const asked = requests.data as { id: string; full_name: string | null; email: string; business: string | null; programme: Programme; plan: Plan; phone: string; background: string; note: string; created_at: string }[];

  return (
    <div className="max-w-5xl mx-auto sm:px-8 sm:py-12"><div className="panel">
      <Link href="/tutorials" className="focus-ring text-sm text-navy-600 underline">Back to tutorials</Link>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mt-4 mb-5">Manage tutorials</h1>
      <nav aria-label="On this page" className="flex flex-wrap gap-x-5 mb-10">{[["requests", "Requests"], ["questions", "Questions"], ["classes", "Classes"], ["news", "Announcements"], ["courses", "Courses"], ["links", "Join links"], ["people", "People"]].map(([id, name]) => <a key={id} href={`#${id}`} className="focus-ring plain-link py-2">{name}</a>)}<Link href="/business/manage" className="focus-ring plain-link py-2">Businesses</Link></nav>

      <section id="requests" className="mb-14 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-2">Plan requests ({asked.length})</h2>
        <p className="text-navy-700 mb-4 max-w-2xl">Approve a request once the person has paid. Their plan opens straight away.</p>
        <ul className="divide-y divide-navy-200 border-y border-navy-200">
          {asked.map((r) => (
            <li key={r.id} className="py-5">
              <p className="font-semibold break-words">{r.business ?? r.full_name ?? "No name given"}: {PLAN_NAMES[r.plan]}, {PROGRAMME_NAMES[r.programme]}</p>
              <p className="text-navy-700 break-words">{[r.email, r.phone, r.background, day(r.created_at)].filter(Boolean).join(", ")}</p>
              {r.note && <p className="mt-2 whitespace-pre-line break-words">{r.note}</p>}
              <div className="flex flex-wrap items-start gap-4 mt-3">{([["yes", "Approve"], ["no", "Decline"]] as const).map(([value, name]) => <ActionForm key={value} action={decideRequest} label={name} quiet={value === "no"}><input type="hidden" name="request" value={r.id} /><input type="hidden" name="approve" value={value} /></ActionForm>)}</div>
            </li>
          ))}
          {!asked.length && <li className="py-4 text-navy-700">No requests are waiting.</li>}
        </ul>
      </section>

      <section id="questions" className="mb-14 scroll-mt-24">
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

      <section id="classes" className="mb-14 scroll-mt-24">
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
            <PlanSelect name="plan" label="Who can join" value="basic" />
            <label className="text-sm font-semibold text-navy-700 sm:col-span-2">Meeting link (Zoom, Google Meet or Teams)<input name="join_url" type="url" required maxLength={500} placeholder="https://" className={`${input} mt-1.5 font-normal`} /></label>
          </ActionForm>
        ) : <p className="text-navy-700">Create a course first, then you can plan its classes.</p>}
      </section>

      <section id="news" className="mb-14 scroll-mt-24">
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
        <ActionForm action={addAnnouncement} label="Post to everyone" clear className="space-y-4 max-w-2xl">
          <label className="block text-sm font-semibold text-navy-700">Title<input name="title" required maxLength={160} className={`${input} mt-1.5 font-normal`} /></label>
          <label className="block text-sm font-semibold text-navy-700">Message (optional)<textarea name="body" rows={3} maxLength={2000} className={`${input} mt-1.5 font-normal`} /></label>
        </ActionForm>
      </section>

      <section id="courses" className="mb-14 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Courses</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {courses.data.map((c) => (
            <li key={c.id}>
              <Link href={`/tutorials/manage/${c.id}`} className="focus-ring flex justify-between gap-4 py-4">
                <span className="min-w-0 break-words"><span className="font-semibold">{c.title}</span> <span className="text-sm text-navy-700">{PROGRAMME_NAMES[c.programme as Programme]}</span></span>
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
          <label className="text-sm font-semibold text-navy-700">Subject<select name="programme" className={`${input} mt-1.5 font-normal`}><option value="learning">Tutorials</option><option value="simulation">Ansys training</option></select></label>
        </ActionForm>
      </section>

      <section id="links" className="mb-14 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-2">Join links</h2>
        <p className="text-navy-600 mb-4 max-w-2xl">For people who have already paid. Opening the link gives them the plan you choose here. Each link works for 30 days or until its places are used.</p>
        <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
          {links.data.map((l) => (
            <li key={l.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-navy-900"><span className="font-semibold">{PROGRAMME_NAMES[l.programme as Programme]}, {PLAN_NAMES[l.plan as Plan]}</span><br />{l.uses} of {l.max_uses} places used, until {day(l.expires_at)}</span>
              <span className="flex items-center gap-2">
                <CopyLink path={`/join/${l.code}`} />
                <ActionForm action={closeJoinLink} label="Close link" quiet><input type="hidden" name="id" value={l.id} /></ActionForm>
              </span>
            </li>
          ))}
          {!links.data.length && <li className="py-4 text-navy-600">No open links.</li>}
        </ul>
        <ActionForm action={createJoinLink} label="Create join link" className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold text-navy-700">Opens<select name="programme" className={`${input} mt-1.5 font-normal`}><option value="learning">Tutorials</option><option value="simulation">Ansys training</option></select></label>
          <PlanSelect name="plan" label="Plan" value="basic" noFree />
          <label className="text-sm font-semibold text-navy-700">Number of students
            <input name="max_uses" type="number" min={1} max={500} defaultValue={30} required className={`${input} mt-1.5 font-normal`} />
          </label>
        </ActionForm>
      </section>

      <section id="people" className="scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">People ({people.length})</h2>
        <ul className="divide-y divide-navy-200 border-y border-navy-200">
          {people.map((s) => (
            <li key={s.user_id}><details>
              <summary className="focus-ring cursor-pointer py-3 text-navy-900">
                <span className="break-words">{s.full_name || "No name given"}</span> <span className="text-navy-700 text-sm break-all">{s.email}</span>
                <span className="block text-sm text-navy-700">Tutorials: {PLAN_NAMES[s.learning]}. Ansys: {PLAN_NAMES[s.simulation]}. {s.lessons_done} {s.lessons_done === 1 ? "lesson" : "lessons"} finished, {s.quiz_percent === null ? "no quiz yet" : `${s.quiz_percent}% in quizzes`}, {s.minutes} {s.minutes === 1 ? "minute" : "minutes"} in lessons, {s.last_active ? `last active ${day(s.last_active)}` : `joined ${day(s.joined_at)}`}</span>
              </summary>
              <ActionForm action={setPlans} label="Save plans" className="flex flex-wrap items-end gap-3 pb-5">
                <input type="hidden" name="person" value={s.user_id} /><PlanSelect name="learning" label="Tutorials" value={s.learning} /><PlanSelect name="simulation" label="Ansys training" value={s.simulation} />
              </ActionForm>
            </details></li>
          ))}
          {!people.length && <li className="py-4 text-navy-600">Nobody yet.</li>}
        </ul>
      </section>
    </div></div>
  );
}
