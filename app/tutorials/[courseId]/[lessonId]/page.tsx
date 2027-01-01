import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { showTime } from "@/lib/days";
import { fileSize } from "@/lib/files";
import { learningVisitor, loadCourse, loadDone } from "@/lib/learning";
import { videoEmbedUrl } from "@/lib/video";
import { askQuestion, saveNote } from "../../actions";
import ActionForm from "../../manage/ActionForm";
import FinishButton from "./FinishButton";
import Quiz from "./Quiz";

export const metadata: Metadata = { title: "Lesson | Mastermind Learning", robots: { index: false } };

export default async function LessonPage({ params }: { params: Promise<{ courseId: string; lessonId: string }> }) {
  const { courseId, lessonId } = await params;
  const { supabase, user } = await learningVisitor(`/tutorials/${courseId}/${lessonId}`);
  const course = await loadCourse(supabase, courseId);
  const at = course.lessons.findIndex((l) => l.id === lessonId), lesson = course.lessons[at];
  if (!lesson) notFound();
  const [done, quiz, marks, note, questions] = await Promise.all([
    loadDone(supabase, user.id),
    supabase.from("quiz_questions").select("id, prompt, options").eq("lesson_id", lesson.id).order("created_at"),
    supabase.from("quiz_attempts").select("score, total").eq("lesson_id", lesson.id).order("score", { ascending: false }).limit(1),
    supabase.from("lesson_notes").select("body").eq("lesson_id", lesson.id).maybeSingle(),
    supabase.rpc("list_lesson_questions", { lesson: lesson.id }),
  ]);
  const failed = quiz.error ?? marks.error ?? note.error ?? questions.error;
  if (failed || !quiz.data) throw new Error("Could not load the lesson", { cause: failed });
  const asked = questions.data as { id: string; body: string; answer: string | null; created_at: string; mine: boolean; asked_by: string | null }[];
  const before = course.lessons[at - 1], after = course.lessons[at + 1], best = marks.data?.[0];
  const embed = lesson.video_url && videoEmbedUrl(lesson.video_url);
  const files = lesson.lesson_files.filter((f) => !f.mime_type.startsWith("video/")), videos = lesson.lesson_files.filter((f) => f.mime_type.startsWith("video/"));

  return (
    <div className="wrap py-10 lg:py-14">
      <Link href={`/tutorials/${course.id}`} className="focus-ring inline-block underline underline-offset-4 py-2 break-words">{course.title}</Link>
      <p className="text-navy-800 mt-3">Lesson {at + 1} of {course.lessons.length}{!lesson.published && ", draft"}</p>
      <h1 className="title-big mt-1 mb-8 break-words">{lesson.title}</h1>
      <div className="grid lg:grid-cols-[7fr_4fr] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          <section className="panel space-y-6">
            {embed && <iframe src={embed} title={`Video: ${lesson.title}`} allowFullScreen allow="fullscreen; picture-in-picture; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" className="w-full aspect-video bg-navy-950" />}
            {videos.map((f) => <figure key={f.id}><video controls preload="metadata" src={`/tutorials/file/${f.id}`} className="w-full bg-navy-950" /><figcaption className="text-sm text-navy-700 mt-1.5 break-all">{f.file_name}</figcaption></figure>)}
            {lesson.body && <p className="text-lg leading-relaxed whitespace-pre-line break-words max-w-[68ch]">{lesson.body}</p>}
            {files.length > 0 && <div><h2 className="title-small mb-2">Files</h2><ul>{files.map((f) => <li key={f.id}><a href={`/tutorials/file/${f.id}`} target="_blank" rel="noopener" className="focus-ring plain-link inline-block py-2 break-all">{f.file_name} ({fileSize(f.size_bytes)})</a></li>)}</ul></div>}
            {!embed && !videos.length && !lesson.body && !files.length && <p>Your tutor is still preparing this lesson.</p>}
            <FinishButton lesson={lesson.id} done={done.has(lesson.id)} />
          </section>
          {quiz.data.length > 0 && <section className="panel"><h2 className="title-mid mb-5">Quiz</h2><Quiz lesson={lesson.id} questions={quiz.data} best={best ? `${best.score} of ${best.total}` : null} /></section>}
          <section className="panel">
            <h2 className="title-mid mb-5">Questions</h2>
            <ActionForm action={askQuestion} label="Ask" clear className="space-y-3">
              <input type="hidden" name="lesson_id" value={lesson.id} />
              <label className="label">Ask about this lesson<textarea name="body" rows={3} required minLength={3} maxLength={2000} className="field" /></label>
              <p className="text-sm text-navy-700">Your tutor sees your name. Once it is answered, classmates see the question without your name.</p>
            </ActionForm>
            <ul className="mt-6 divide-y divide-navy-200">
              {asked.map((q) => (
                <li key={q.id} className="py-5">
                  <p className="text-sm text-navy-700">{q.asked_by ?? (q.mine ? "You" : "A classmate")}, {showTime(q.created_at)}</p>
                  <p className="font-semibold mt-1 whitespace-pre-line break-words">{q.body}</p>
                  {q.answer ? <p className="mt-2 border-l-4 border-navy-300 pl-4 whitespace-pre-line break-words">{q.answer}</p> : <p className="mt-2 text-navy-700">Waiting for an answer.</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section className="panel lg:sticky lg:top-24">
          <h2 className="title-small mb-3">My notes</h2>
          <ActionForm action={saveNote} label="Save notes" className="space-y-3">
            <input type="hidden" name="lesson_id" value={lesson.id} />
            <label><span className="text-navy-800">Private. Only you can read them here.</span><textarea name="body" rows={12} maxLength={10000} defaultValue={note.data?.body ?? ""} className="field" /></label>
          </ActionForm>
        </section>
      </div>
      <nav aria-label="Lessons" className="flex flex-wrap justify-between gap-4 mt-8">
        {before ? <Link href={`/tutorials/${course.id}/${before.id}`} className="btn btn-plain bg-white focus-ring max-w-full"><span className="truncate">Previous: {before.title}</span></Link> : <span />}
        {after && <Link href={`/tutorials/${course.id}/${after.id}`} className="btn btn-navy focus-ring max-w-full"><span className="truncate">Next: {after.title}</span></Link>}
      </nav>
    </div>
  );
}
