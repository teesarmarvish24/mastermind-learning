import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import { loadCourses, loadOutline, teacher } from "@/lib/learning";
import { createCourse } from "../actions";

export const metadata: Metadata = { title: "Courses", robots: { index: false } };

export default async function CoursesPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params, { supabase, subject, home } = await teacher(site, "/courses");
  const [courses, lessons] = await Promise.all([loadCourses(supabase, subject), loadOutline(supabase)]);
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site={site} here="courses" />
      <h1 className="title-big mb-3">Courses</h1>
      <p className="text-lg text-navy-800 mb-8 max-w-[40rem]">Open a course to add its lessons, videos, files, quizzes and assessments. Students see nothing until you tick “Show this”.</p>
      <div className="panel">
        <ul className="divide-y divide-navy-200 mb-8">
          {courses.map((c) => { const n = lessons.filter((l) => l.course_id === c.id).length; return <li key={c.id}><Link href={`${home}/courses/${c.id}`} className="focus-ring group flex flex-wrap justify-between gap-x-4 py-4"><span className="title-small min-w-0 break-words group-hover:underline underline-offset-4">{c.title}</span><span className="text-navy-700">{n} {n === 1 ? "lesson" : "lessons"}, {c.published ? "published" : "draft"}</span></Link></li>; })}
          {!courses.length && <li className="py-3">No courses yet. Name your first one below.</li>}
        </ul>
        <ActionForm action={createCourse} label="Create course" className="flex flex-wrap items-end gap-3"><input type="hidden" name="programme" value={subject} /><label className="label grow max-w-md">New course title<input name="title" required maxLength={120} className="field" /></label></ActionForm>
      </div>
    </div>
  );
}
