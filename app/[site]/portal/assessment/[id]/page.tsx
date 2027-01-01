import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { assessmentState, student, loadAssessments, loadCourses } from "@/lib/learning";
import Paper from "./Paper";

export const metadata: Metadata = { title: "Assessment", robots: { index: false } };

export default async function AssessmentPage({ params }: { params: Promise<{ site: string; id: string }> }) {
  const { site, id } = await params;
  const { supabase, user, home, subject } = await student(site, `/assessment/${id}`);
  const assessment = z.uuid().safeParse(id).success && (await loadAssessments(supabase, (await loadCourses(supabase, subject)).map((c) => c.id))).find((a) => a.id === id);
  if (!assessment) notFound();
  const state = assessmentState(assessment);
  const questions = state.can ? await supabase.from("assessment_questions").select("id, prompt, options, points").eq("assessment_id", id).order("created_at") : null;
  if (questions?.error) throw new Error("Could not load the questions", { cause: questions.error });
  return (
    <div className="max-w-[52rem] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <Link href={`${home}/${assessment.course_id}`} className="focus-ring underline underline-offset-4 inline-block py-2">Back to the course</Link>
      <h1 className="title-big mt-3 break-words">{assessment.title}</h1>
      <p role="status" className="text-lg font-semibold mt-3">{state.text}</p>
      {assessment.description && <p className="text-lg mt-4 whitespace-pre-line break-words">{assessment.description}</p>}
      {questions && <div className="panel mt-8">{questions.data.length ? <Paper id={id} person={user.id} questions={questions.data} /> : <p>Your tutor is still adding the questions.</p>}</div>}
    </div>
  );
}
