import type { Metadata } from "next";
import { Check } from "lucide-react";
import Link from "next/link";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { learningVisitor, loadClasses, loadCourse, loadDone } from "@/lib/learning";

export const metadata: Metadata = { title: "Course | Mastermind Learning", robots: { index: false } };

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { supabase, user, role } = await learningVisitor(`/tutorials/${courseId}`);
  const course = await loadCourse(supabase, courseId);
  const [classes, done] = await Promise.all([loadClasses(supabase, course.id), loadDone(supabase, user.id)]);
  const finished = course.lessons.filter((l) => done.has(l.id)).length;

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap justify-between gap-4">
        <Link href="/tutorials" className="focus-ring underline underline-offset-4 py-2">All tutorials</Link>
        {role === "owner" && <Link href={`/tutorials/manage/${course.id}`} className="focus-ring underline underline-offset-4 py-2">Edit this course</Link>}
      </div>
      <h1 className="title-big mt-3 break-words">{course.title}</h1>
      {course.summary && <p className="text-lg text-navy-900 mt-3 max-w-[46rem] whitespace-pre-line break-words">{course.summary}</p>}
      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start mt-8">
        <section className="panel">
          <h2 className="title-mid mb-4">Lessons</h2>
          {course.lessons.length ? <ProgressBar done={finished} total={course.lessons.length} /> : <p>Lessons are being added.</p>}
          <ol className="divide-y divide-navy-200 mt-5">
            {course.lessons.map((l, i) => (
              <li key={l.id}>
                <Link href={`/tutorials/${course.id}/${l.id}`} className="focus-ring group grid grid-cols-[2.25rem_1fr] gap-4 py-4 items-center">
                  <span className={`w-9 h-9 inline-flex items-center justify-center font-semibold ${done.has(l.id) ? "bg-navy-800 text-white" : "border border-navy-300"}`}>{done.has(l.id) ? <><Check aria-hidden="true" size={18} /><span className="sr-only">Finished</span></> : i + 1}</span>
                  <span className="min-w-0"><span className="font-semibold text-lg group-hover:underline underline-offset-4 break-words">{l.title}</span>{!l.published && <span className="text-sm text-navy-700 ml-3">draft</span>}
                    <span className="block text-navy-700 text-sm">{[l.video_url && "Video", l.body && "Notes", l.lesson_files.length && `${l.lesson_files.length} ${l.lesson_files.length === 1 ? "file" : "files"}`].filter(Boolean).join(", ")}</span></span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section className="panel"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} /></section>
      </div>
    </div>
  );
}
