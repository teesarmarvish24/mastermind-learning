import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Lesson = { id: string; title: string; body: string; video_url: string | null; position: number; published: boolean; lesson_files: LessonFile[] };
export type LessonFile = { id: string; file_name: string; mime_type: string; size_bytes: number };

/** The signed-in person and their place in Tutorials (null if they have not joined). */
export async function learningVisitor(path: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirectedFrom=${encodeURIComponent(path)}`);
  const { data, error } = await supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle();
  if (error) throw new Error("Could not check membership", { cause: error });
  return { supabase, user, role: (data?.role ?? null) as "owner" | "student" | null };
}

/** Owner-only pages and actions. Everyone else is told the page does not exist. */
export async function requireOwner(path = "/tutorials/manage") {
  const visitor = await learningVisitor(path);
  if (visitor.role !== "owner") notFound();
  return visitor;
}

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** A course with its lessons, or "not found". The database decides what this person may see. */
export async function loadCourse(supabase: Awaited<ReturnType<typeof createClient>>, id: string) {
  if (!UUID.test(id)) notFound();
  const { data, error } = await supabase
    .from("courses")
    .select("id, title, summary, published, course_lessons(id, title, body, video_url, position, published, lesson_files(id, file_name, mime_type, size_bytes))")
    .eq("id", id)
    .order("position", { referencedTable: "course_lessons" })
    .order("created_at", { referencedTable: "course_lessons" })
    .maybeSingle();
  if (error) throw new Error("Could not load the course", { cause: error });
  if (!data) notFound();
  return { ...data, lessons: data.course_lessons as Lesson[] };
}
