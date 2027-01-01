import type { Metadata } from "next";
import { Check, Lock } from "lucide-react";
import Link from "next/link";
import AssessmentList from "@/components/AssessmentList";
import PlanTag from "@/components/PlanTag";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { student, loadAssessments, loadClasses, loadCourse, loadDone } from "@/lib/learning";

export const metadata: Metadata = { title: "Course", robots: { index: false } };

export default async function CoursePage({ params }: { params: Promise<{ site: string; courseId: string }> }) {
  const { site, courseId } = await params;
  const { supabase, user, owner, home, subject } = await student(site, `/${courseId}`);
  const course = await loadCourse(supabase, courseId, subject, (to) => `${to}/portal/${courseId}`);
  const [classes, done, assessments] = await Promise.all([loadClasses(supabase, [course.id]), loadDone(supabase, user.id), loadAssessments(supabase, [course.id])]);
  const finished = course.lessons.filter((l) => done.has(l.id)).length, locked = course.lessons.filter((l) => !l.open).length;

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap justify-between gap-4">
        <Link href={home} className="focus-ring underline underline-offset-4 py-2">My courses</Link>
        {owner && <Link href={`/${site}/manage/courses/${course.id}`} className="focus-ring underline underline-offset-4 py-2">Edit this course</Link>}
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
                <Link href={`${home}/${course.id}/${l.id}`} className="focus-ring group grid grid-cols-[2.25rem_1fr_auto] gap-4 py-4 items-center">
                  <span className={`w-9 h-9 rounded-md inline-flex items-center justify-center font-semibold ${done.has(l.id) ? "bg-navy-800 text-white" : l.open ? "border border-navy-300" : "bg-navy-100 text-navy-800"}`}>{done.has(l.id) ? <><Check aria-hidden="true" size={18} /><span className="sr-only">Finished</span></> : l.open ? i + 1 : <><Lock aria-hidden="true" size={16} /><span className="sr-only">Locked</span></>}</span>
                  <span className="min-w-0"><span className="font-semibold text-lg group-hover:underline underline-offset-4 break-words">{l.title}</span>{!l.published && <span className="text-sm text-navy-700 ml-3">draft</span>}
                    <span className="block text-navy-700 text-sm">{[l.has_video && "Video", l.has_notes && "Notes", l.files && `${l.files} ${l.files === 1 ? "file" : "files"}`].filter(Boolean).join(", ")}</span></span>
                  {!l.open && <PlanTag plan={l.plan} />}
                </Link>
              </li>
            ))}
          </ol>
          {locked > 0 && <p className="mt-6 pt-6 border-t border-navy-200 text-lg">{locked} {locked === 1 ? "lesson needs" : "lessons need"} a higher plan. <Link href={`/${site}/plans`} className="focus-ring plain-link">See plans</Link></p>}
        </section>
        <div className="space-y-8">
          <section className="panel"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} home={home} /></section>
          {assessments.length > 0 && <section className="panel"><h2 className="title-mid mb-2">Assessments</h2><AssessmentList items={assessments} home={home} /></section>}
        </div>
      </div>
    </div>
  );
}
