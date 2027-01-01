import type { Metadata } from "next";
import Link from "next/link";
import PlanSelect from "@/components/PlanSelect";
import { type LessonFile, loadCourse, requireOwner } from "@/lib/learning";
import { PLAN_NAMES, type Plan } from "@/lib/plans";
import { fileSize } from "@/lib/files";
import { addLesson, addQuizQuestion, createAssessment, removeFile, removeQuizQuestion, saveCourse, saveLesson } from "../actions";
import ActionForm from "../ActionForm";
import FileUpload from "../FileUpload";

export const metadata: Metadata = { title: "Edit course | Mastermind Learning", robots: { index: false } };
const input = "mt-1.5 w-full rounded-md border-[1.5px] border-navy-200 px-3.5 py-2.5 text-navy-900 font-normal";
const label = "block text-sm font-semibold text-navy-700";

function Publish({ on, what }: { on: boolean; what: string }) {
  return (
    <label className="flex items-center gap-2.5 text-sm font-semibold text-navy-700 py-2">
      <input type="checkbox" name="published" defaultChecked={on} className="w-5 h-5" /> Show this {what} to students
    </label>
  );
}

export default async function EditCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { supabase } = await requireOwner(`/tutorials/manage/${courseId}`);
  const found = await loadCourse(supabase, courseId);
  const [details, assessments, videos] = await Promise.all([
    supabase.from("course_lessons").select("id, body, lesson_files(id, file_name, mime_type, size_bytes, plan)").eq("course_id", found.id),
    supabase.from("assessments").select("id, title, published").eq("course_id", found.id).order("created_at"),
    Promise.all(found.lessons.map(async (l) => (await supabase.rpc("lesson_video", { lesson: l.id })) as { data: string | null; error: unknown })),
  ]);
  const failed = details.error ?? assessments.error ?? videos.find((v) => v.error)?.error;
  if (failed || !details.data || !assessments.data) throw new Error("Could not load the course", { cause: failed });
  const course = { ...found, lessons: found.lessons.map((l, i) => { const d = details.data.find((x) => x.id === l.id); return { ...l, body: (d?.body ?? "") as string, lesson_files: (d?.lesson_files ?? []) as LessonFile[], video_url: videos[i].data }; }) };
  const quizzes = await Promise.all(course.lessons.map(async (l) => {
    const { data, error } = await supabase.rpc("list_quiz_answers", { lesson: l.id });
    if (error) throw new Error("Could not load the quizzes", { cause: error });
    return data as { id: string; prompt: string; options: string[]; correct: number; explanation: string }[];
  }));

  return (
    <div className="max-w-4xl mx-auto sm:px-8 sm:py-12"><div className="panel">
      <div className="flex justify-between gap-4 text-sm text-navy-600">
        <Link href="/tutorials/manage" className="focus-ring underline">All courses</Link>
        <Link href={`/tutorials/${course.id}`} className="focus-ring underline">View the course page</Link>
      </div>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mt-4 mb-8 break-words">{course.title}</h1>

      <ActionForm action={saveCourse} label="Save course" className="space-y-4 mb-14">
        <input type="hidden" name="id" value={course.id} />
        <label className={label}>Course title<input name="title" required maxLength={120} defaultValue={course.title} className={input} /></label>
        <label className={label}>Summary<textarea name="summary" rows={3} maxLength={1000} defaultValue={course.summary} className={input} /></label>
        <label className={label}>Subject<select name="programme" defaultValue={course.programme} className={input}><option value="learning">Tutorials</option><option value="simulation">Ansys training</option></select></label>
        <Publish on={course.published} what="course" />
      </ActionForm>

      <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Lessons</h2>
      <div className="border-t border-navy-200 mb-10">
        {course.lessons.map((lesson, i) => (
          <details key={lesson.id} className="border-b border-navy-200">
            <summary className="focus-ring cursor-pointer py-4 text-navy-900">
              <span className="font-semibold break-words">{lesson.position}. {lesson.title}</span>
              <span className="text-sm text-navy-600 ml-3">{lesson.published ? "published" : "draft"}, {PLAN_NAMES[lesson.plan as Plan]}</span>
            </summary>
            <div className="pb-8 space-y-6">
              <ActionForm action={saveLesson} label="Save lesson" className="space-y-4">
                <input type="hidden" name="id" value={lesson.id} />
                <label className={label}>Lesson title<input name="title" required maxLength={160} defaultValue={lesson.title} className={input} /></label>
                <label className={label}>Video link (YouTube, Vimeo or Google Drive)<input name="video_url" type="url" maxLength={500} defaultValue={lesson.video_url ?? ""} className={input} /></label>
                <div className="grid sm:grid-cols-2 gap-4"><PlanSelect name="plan" label="Who can open this lesson" value={lesson.plan} /><PlanSelect name="video_plan" label="Who can watch the video link" value={lesson.video_plan} noFree /></div>
                <label className={label}>Notes<textarea name="body" rows={6} maxLength={20000} defaultValue={lesson.body} className={input} /></label>
                <label className={`${label} max-w-28`}>Order<input name="position" type="number" min={1} max={999} required defaultValue={lesson.position} className={input} /></label>
                <Publish on={lesson.published} what="lesson" />
              </ActionForm>
              <div>
                <h3 className="text-sm font-semibold text-navy-700 mb-2">Files</h3>
                <ul className="mb-4">
                  {lesson.lesson_files.map((f) => (
                    <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-4">
                      <a href={`/tutorials/file/${f.id}`} target="_blank" rel="noopener" className="focus-ring underline text-navy-800 break-all">{f.file_name} ({fileSize(f.size_bytes)}, {PLAN_NAMES[f.plan]})</a>
                      <ActionForm action={removeFile} label="Remove" quiet><input type="hidden" name="id" value={f.id} /></ActionForm>
                    </li>
                  ))}
                </ul>
                <FileUpload lessonId={lesson.id} plan={lesson.plan} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-700 mb-2">Quiz ({quizzes[i].length} {quizzes[i].length === 1 ? "question" : "questions"})</h3>
                <ol className="mb-4 list-decimal pl-5 space-y-2">
                  {quizzes[i].map((q) => (
                    <li key={q.id}>
                      <span className="break-words">{q.prompt}</span> <span className="text-navy-700 break-words">Right answer: {q.options[q.correct - 1]}</span>
                      <ActionForm action={removeQuizQuestion} label="Remove" quiet><input type="hidden" name="id" value={q.id} /></ActionForm>
                    </li>
                  ))}
                </ol>
                <ActionForm action={addQuizQuestion} label="Add question" clear className="space-y-4">
                  <input type="hidden" name="lesson_id" value={lesson.id} />
                  <label className={label}>Question<textarea name="prompt" rows={2} required maxLength={1000} className={input} /></label>
                  <label className={label}>Answers, one on each line<textarea name="options" rows={4} required maxLength={2000} className={input} /></label>
                  <label className={`${label} max-w-48`}>Number of the right answer<input name="correct" type="number" min={1} max={6} required className={input} /></label>
                  <label className={label}>Why it is right (shown after marking)<textarea name="explanation" rows={2} maxLength={1000} className={input} /></label>
                </ActionForm>
              </div>
            </div>
          </details>
        ))}
        {!course.lessons.length && <p className="py-4 text-navy-600 border-b border-navy-200">No lessons yet.</p>}
      </div>

      <ActionForm action={addLesson} label="Add lesson" clear className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="course_id" value={course.id} />
        <label className={`${label} grow max-w-md`}>New lesson title<input name="title" required maxLength={160} className={input} /></label>
      </ActionForm>

      <h2 className="font-display text-xl font-semibold text-navy-950 mt-14 mb-4">Assessments</h2>
      <ul className="divide-y divide-navy-200 border-y border-navy-200 mb-6">
        {assessments.data.map((a) => <li key={a.id}><Link href={`/tutorials/manage/assessment/${a.id}`} className="focus-ring flex justify-between gap-4 py-4"><span className="font-semibold min-w-0 break-words">{a.title}</span><span className="text-sm text-navy-700 shrink-0">{a.published ? "published" : "draft"}</span></Link></li>)}
        {!assessments.data.length && <li className="py-4 text-navy-700">No assessments yet.</li>}
      </ul>
      <ActionForm action={createAssessment} label="Create assessment" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="course_id" value={course.id} />
        <label className={`${label} grow max-w-md`}>New assessment title<input name="title" required maxLength={160} className={input} /></label>
      </ActionForm>
    </div></div>
  );
}
