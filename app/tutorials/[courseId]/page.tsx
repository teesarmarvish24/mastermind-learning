import type { Metadata } from "next";
import Link from "next/link";
import { learningVisitor, loadCourse } from "@/lib/learning";
import { fileSize } from "@/lib/files";
import { videoEmbedUrl } from "@/lib/video";

export const metadata: Metadata = { title: "Course | Mastermind Learning", robots: { index: false } };

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const { supabase, role } = await learningVisitor(`/tutorials/${courseId}`);
  const course = await loadCourse(supabase, courseId);

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
      <div className="flex justify-between gap-4 text-sm text-navy-600">
        <Link href="/tutorials" className="focus-ring underline">All tutorials</Link>
        {role === "owner" && <Link href={`/tutorials/manage/${course.id}`} className="focus-ring underline">Edit this course</Link>}
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-4 mb-3 break-words">{course.title}</h1>
      {course.summary && <p className="text-navy-600 leading-relaxed whitespace-pre-line break-words">{course.summary}</p>}
      {!course.lessons.length && <p className="mt-10 text-navy-700">Lessons are being added.</p>}
      <ol>
        {course.lessons.map((lesson, i) => {
          const embed = lesson.video_url && videoEmbedUrl(lesson.video_url);
          return (
            <li key={lesson.id} className="mt-12 pt-8 border-t border-navy-100">
              <h2 className="font-display text-2xl font-semibold text-navy-950 mb-4 break-words">
                {i + 1}. {lesson.title}{!lesson.published && <span className="font-sans text-sm font-normal text-navy-600 ml-3">draft</span>}
              </h2>
              {embed && (
                <iframe src={embed} title={`Video: ${lesson.title}`} loading="lazy" allowFullScreen allow="fullscreen; picture-in-picture; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" className="w-full aspect-video rounded-lg bg-navy-950 mb-5" />
              )}
              {lesson.body && <p className="text-navy-800 leading-relaxed whitespace-pre-line break-words mb-5">{lesson.body}</p>}
              {lesson.lesson_files.filter((f) => f.mime_type.startsWith("video/")).map((f) => (
                <figure key={f.id} className="mb-5">
                  <video controls preload="metadata" src={`/tutorials/file/${f.id}`} className="w-full rounded-lg bg-navy-950" />
                  <figcaption className="text-sm text-navy-600 mt-1.5 break-all">{f.file_name}</figcaption>
                </figure>
              ))}
              <ul className="space-y-2">
                {lesson.lesson_files.filter((f) => !f.mime_type.startsWith("video/")).map((f) => (
                  <li key={f.id}>
                    <a href={`/tutorials/file/${f.id}`} target="_blank" rel="noopener" className="focus-ring inline-block py-1.5 font-semibold text-navy-800 underline break-all">
                      {f.file_name} ({fileSize(f.size_bytes)})
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
