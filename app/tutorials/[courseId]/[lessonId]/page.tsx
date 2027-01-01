import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { showTime } from "@/lib/days";
import { fileSize } from "@/lib/files";
import PlanTag from "@/components/PlanTag";
import { learningVisitor, loadCourse, loadDone, type LessonFile } from "@/lib/learning";
import { includes, PLAN_NAMES } from "@/lib/plans";
import { videoEmbedUrl } from "@/lib/video";
import { askQuestion, saveNote } from "../../actions";
import ActionForm from "../../manage/ActionForm";
import FinishButton from "./FinishButton";
import Quiz from "./Quiz";
import WatchTime from "./WatchTime";

export const metadata: Metadata = { title: "Lesson | Mastermind Learning", robots: { index: false } };

export default async function LessonPage({ params }: { params: Promise<{ courseId: string; lessonId: string }> }) {
  const { courseId, lessonId } = await params;
  const { supabase, user, role, plans } = await learningVisitor(`/tutorials/${courseId}/${lessonId}`);
  const course = await loadCourse(supabase, courseId);
  const at = course.lessons.findIndex((l) => l.id === lessonId), lesson = course.lessons[at];
  if (!lesson) notFound();
  const plan = plans[course.programme], upgrade = <Link href={`/plans/${course.programme}`} className="focus-ring plain-link">See plans</Link>;
  if (!lesson.open) return (
    <div className="wrap py-10 lg:py-14">
      <Link href={`/tutorials/${course.id}`} className="focus-ring inline-block underline underline-offset-4 py-2 break-words">{course.title}</Link>
      <h1 className="title-big mt-3 mb-8 break-words">{lesson.title}</h1>
      <div className="panel max-w-[46rem] text-lg"><p><PlanTag plan={lesson.plan} /></p><p className="mt-3">This lesson is part of {PLAN_NAMES[lesson.plan]}. Your plan is {PLAN_NAMES[plan]}.</p><Link href={`/plans/${course.programme}?plan=${lesson.plan}#ask`} className="btn btn-navy focus-ring mt-6">Ask for {PLAN_NAMES[lesson.plan]}</Link></div>
    </div>
  );
  const [done, quiz, marks, note, questions, content, video, filed] = await Promise.all([
    loadDone(supabase, user.id),
    supabase.from("quiz_questions").select("id, prompt, options").eq("lesson_id", lesson.id).order("created_at"),
    supabase.from("quiz_attempts").select("score, total").eq("lesson_id", lesson.id).order("score", { ascending: false }).limit(1),
    supabase.from("lesson_notes").select("body").eq("lesson_id", lesson.id).maybeSingle(),
    supabase.rpc("list_lesson_questions", { lesson: lesson.id }),
    supabase.from("course_lessons").select("body").eq("id", lesson.id).maybeSingle(),
    supabase.rpc("lesson_video", { lesson: lesson.id }),
    supabase.rpc("lesson_file_list", { lesson: lesson.id }),
  ]);
  const failed = quiz.error ?? marks.error ?? note.error ?? questions.error ?? content.error ?? video.error ?? filed.error;
  if (failed || !quiz.data) throw new Error("Could not load the lesson", { cause: failed });
  const asked = questions.data as { id: string; body: string; answer: string | null; created_at: string; mine: boolean; asked_by: string | null }[];
  const before = course.lessons[at - 1], after = course.lessons[at + 1], best = marks.data?.[0];
  const body = content.data?.body as string | undefined, embed = video.data && videoEmbedUrl(video.data as string), canAsk = role === "owner" || includes(plan, "basic");
  const all = filed.data as (LessonFile & { open: boolean })[], lockedFiles = all.filter((f) => !f.open && !f.mime_type.startsWith("video/"));
  // A video exists, but none of it is in this plan
  const lockedVideo = lesson.has_video && !embed && !all.some((f) => f.open && f.mime_type.startsWith("video/"));
  const videoPlan = all.find((f) => f.mime_type.startsWith("video/"))?.plan ?? lesson.video_plan;
  const files = all.filter((f) => f.open && !f.mime_type.startsWith("video/")), videos = all.filter((f) => f.open && f.mime_type.startsWith("video/"));

  return (
    <div className="wrap py-10 lg:py-14">
      <Link href={`/tutorials/${course.id}`} className="focus-ring inline-block underline underline-offset-4 py-2 break-words">{course.title}</Link>
      <p className="text-navy-800 mt-3">Lesson {at + 1} of {course.lessons.length}{!lesson.published && ", draft"}</p>
      <h1 className="title-big mt-1 mb-8 break-words">{lesson.title}</h1>
      <div className="grid lg:grid-cols-[7fr_4fr] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          <WatchTime lesson={lesson.id} />
          <section className="panel space-y-6">
            {lockedVideo && <div className="on-navy aspect-video grid place-content-center text-center p-6"><p className="title-mid">The video is in {PLAN_NAMES[videoPlan]}</p><p className="mt-4">{upgrade}</p></div>}
            {embed && <iframe src={embed} title={`Video: ${lesson.title}`} allowFullScreen allow="fullscreen; picture-in-picture; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" className="w-full aspect-video bg-navy-950" />}
            {videos.map((f) => <figure key={f.id}><video controls preload="metadata" src={`/tutorials/file/${f.id}`} className="w-full bg-navy-950" /><figcaption className="text-sm text-navy-700 mt-1.5 break-all">{f.file_name}</figcaption></figure>)}
            {body && <p className="text-lg leading-relaxed whitespace-pre-line break-words max-w-[68ch]">{body}</p>}
            {files.length + lockedFiles.length > 0 && <div><h2 className="title-small mb-2">Files</h2><ul>{files.map((f) => <li key={f.id}><a href={`/tutorials/file/${f.id}`} target="_blank" rel="noopener" className="focus-ring plain-link inline-block py-2 break-all">{f.file_name} ({fileSize(f.size_bytes)})</a></li>)}{lockedFiles.map((f) => <li key={f.id} className="py-2 flex flex-wrap gap-x-4"><span className="break-all text-navy-700">{f.file_name}</span><PlanTag plan={f.plan} /></li>)}</ul></div>}
            {!lesson.has_video && !body && !all.length && <p>Your tutor is still preparing this lesson.</p>}
            <FinishButton lesson={lesson.id} done={done.has(lesson.id)} />
          </section>
          {quiz.data.length > 0 && <section className="panel"><h2 className="title-mid mb-5">Quiz</h2><Quiz lesson={lesson.id} questions={quiz.data} best={best ? `${best.score} of ${best.total}` : null} /></section>}
          <section className="panel">
            <h2 className="title-mid mb-5">Questions</h2>
            {canAsk ? <ActionForm action={askQuestion} label="Ask" clear className="space-y-3">
              <input type="hidden" name="lesson_id" value={lesson.id} />
              <label className="label">Ask about this lesson<textarea name="body" rows={3} required minLength={3} maxLength={2000} className="field" /></label>
              <p className="text-sm text-navy-700">Your tutor sees your name. Once it is answered, classmates see the question without your name.</p>
            </ActionForm> : <p>Asking your tutor is part of Basic. {upgrade}</p>}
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
