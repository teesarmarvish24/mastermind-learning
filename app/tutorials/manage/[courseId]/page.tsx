import type { Metadata } from "next";
import Link from "next/link";
import { loadCourse, requireOwner } from "@/lib/learning";
import { fileSize } from "@/lib/files";
import { addLesson, removeFile, saveCourse, saveLesson } from "../actions";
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
  const course = await loadCourse(supabase, courseId);

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
      <div className="flex justify-between gap-4 text-sm text-navy-600">
        <Link href="/tutorials/manage" className="focus-ring underline">All courses</Link>
        <Link href={`/tutorials/${course.id}`} className="focus-ring underline">View the course page</Link>
      </div>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mt-4 mb-8 break-words">{course.title}</h1>

      <ActionForm action={saveCourse} label="Save course" className="space-y-4 mb-14">
        <input type="hidden" name="id" value={course.id} />
        <label className={label}>Course title<input name="title" required maxLength={120} defaultValue={course.title} className={input} /></label>
        <label className={label}>Summary<textarea name="summary" rows={3} maxLength={1000} defaultValue={course.summary} className={input} /></label>
        <Publish on={course.published} what="course" />
      </ActionForm>

      <h2 className="font-display text-xl font-semibold text-navy-950 mb-4">Lessons</h2>
      <div className="border-t border-navy-100 mb-10">
        {course.lessons.map((lesson) => (
          <details key={lesson.id} className="border-b border-navy-100">
            <summary className="focus-ring cursor-pointer py-4 text-navy-900">
              <span className="font-semibold break-words">{lesson.position}. {lesson.title}</span>
              <span className="text-sm text-navy-600 ml-3">{lesson.published ? "published" : "draft"}</span>
            </summary>
            <div className="pb-8 space-y-6">
              <ActionForm action={saveLesson} label="Save lesson" className="space-y-4">
                <input type="hidden" name="id" value={lesson.id} />
                <label className={label}>Lesson title<input name="title" required maxLength={160} defaultValue={lesson.title} className={input} /></label>
                <label className={label}>Video link (YouTube, Vimeo or Google Drive)<input name="video_url" type="url" maxLength={500} defaultValue={lesson.video_url ?? ""} className={input} /></label>
                <label className={label}>Notes<textarea name="body" rows={6} maxLength={20000} defaultValue={lesson.body} className={input} /></label>
                <label className={`${label} max-w-28`}>Order<input name="position" type="number" min={1} max={999} required defaultValue={lesson.position} className={input} /></label>
                <Publish on={lesson.published} what="lesson" />
              </ActionForm>
              <div>
                <h3 className="text-sm font-semibold text-navy-700 mb-2">Files</h3>
                <ul className="mb-4">
                  {lesson.lesson_files.map((f) => (
                    <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-4">
                      <a href={`/tutorials/file/${f.id}`} target="_blank" rel="noopener" className="focus-ring underline text-navy-800 break-all">{f.file_name} ({fileSize(f.size_bytes)})</a>
                      <ActionForm action={removeFile} label="Remove" quiet><input type="hidden" name="id" value={f.id} /></ActionForm>
                    </li>
                  ))}
                </ul>
                <FileUpload lessonId={lesson.id} />
              </div>
            </div>
          </details>
        ))}
        {!course.lessons.length && <p className="py-4 text-navy-600 border-b border-navy-100">No lessons yet.</p>}
      </div>

      <ActionForm action={addLesson} label="Add lesson" clear className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="course_id" value={course.id} />
        <label className={`${label} grow max-w-md`}>New lesson title<input name="title" required maxLength={160} className={input} /></label>
      </ActionForm>
    </div>
  );
}
