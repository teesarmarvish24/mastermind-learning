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

export type Supabase = Awaited<ReturnType<typeof createClient>>;
export type LiveClass = { id: string; title: string; starts_at: string; minutes: number; join_url: string; cancelled: boolean; course_id: string };

/** Classes that have not finished yet, soonest first. The database leaves out courses this person may not see. */
export async function loadClasses(supabase: Supabase, course?: string) {
  // The longest class is eight hours, so anything that started earlier is over.
  let ask = supabase.from("live_classes").select("id, title, starts_at, minutes, join_url, cancelled, course_id").gt("starts_at", new Date(Date.now() - 8 * 3_600_000).toISOString()).order("starts_at").limit(50);
  if (course) ask = ask.eq("course_id", course);
  const { data, error } = await ask;
  if (error) throw new Error("Could not load the timetable", { cause: error });
  return (data as LiveClass[]).filter((c) => Date.parse(c.starts_at) + c.minutes * 60_000 > Date.now());
}

/** The lessons this person has marked as finished. */
export async function loadDone(supabase: Supabase, user: string) {
  const { data, error } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user);
  if (error) throw new Error("Could not load progress", { cause: error });
  return new Set(data.map((d) => d.lesson_id as string));
}

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** A course with its lessons, or "not found". The database decides what this person may see. */
export async function loadCourse(supabase: Supabase, id: string) {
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
