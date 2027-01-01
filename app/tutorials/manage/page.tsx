import type { Metadata } from "next";
import Link from "next/link";
import { requireOwner } from "@/lib/learning";
import { closeJoinLink, createCourse, createJoinLink } from "./actions";
import ActionForm from "./ActionForm";
import CopyLink from "./CopyLink";

export const metadata: Metadata = { title: "Manage tutorials | Mastermind Learning", robots: { index: false } };
const input = "w-full rounded-md border-[1.5px] border-navy-200 px-3.5 py-2.5 text-navy-900";
const day = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function ManagePage() {
  const { supabase } = await requireOwner();
  const now = new Date().toISOString();
  const [courses, links, students] = await Promise.all([
    supabase.from("courses").select("id, title, published, course_lessons(count)").order("created_at", { ascending: false }),
    supabase.from("learning_join_links").select("id, code, uses, max_uses, expires_at").eq("active", true).gt("expires_at", now).order("created_at", { ascending: false }),
    supabase.rpc("list_learning_students"),
  ]);
  if (courses.error || links.error || students.error) throw new Error("Could not load the tutorials manager");
  const people = students.data as { full_name: string | null; email: string; joined_at: string }[];

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
      <Link href="/tutorials" className="focus-ring text-sm text-navy-600 underline">Back to tutorials</Link>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mt-4 mb-10">Manage tutorials</h1>

      <section className="mb-14">
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Courses</h2>
        <ul className="divide-y divide-navy-100 border-y border-navy-100 mb-6">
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
        <ul className="divide-y divide-navy-100 border-y border-navy-100 mb-6">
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
        <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Students who have joined ({people.length})</h2>
        <ul className="divide-y divide-navy-100 border-y border-navy-100">
          {people.map((s) => (
            <li key={s.email} className="py-3 flex flex-wrap justify-between gap-x-4 text-navy-900">
              <span className="min-w-0 break-words">{s.full_name || "No name given"} <span className="text-navy-600 text-sm break-all">{s.email}</span></span>
              <span className="text-sm text-navy-600">{day(s.joined_at)}</span>
            </li>
          ))}
          {!people.length && <li className="py-4 text-navy-600">Nobody yet.</li>}
        </ul>
      </section>
    </div>
  );
}
