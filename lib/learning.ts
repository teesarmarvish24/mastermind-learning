import "server-only";
import { notFound, redirect } from "next/navigation";
import { showTime } from "@/lib/days";
import type { Plan, Programme } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";

export type Subject = Exclude<Programme, "scaleup">;
/** A lesson as anyone may see it: what it is called and which plan opens it. */
export type Lesson = { id: string; course_id: string; title: string; position: number; published: boolean; plan: Plan; video_plan: Plan; has_video: boolean; has_notes: boolean; files: number; open: boolean };
export type LessonFile = { id: string; file_name: string; mime_type: string; size_bytes: number; plan: Plan };

/** The signed-in person and their plan for each subject. Everyone with an account is on Free. */
export async function learningVisitor(path: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirectedFrom=${encodeURIComponent(path)}`);
  const [member, access] = await Promise.all([
    supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("course_access").select("programme, plan").eq("user_id", user.id),
  ]);
  if (member.error || access.error) throw new Error("Could not check the plan", { cause: member.error ?? access.error });
  const owner = member.data?.role === "owner", plan = (p: Subject): Plan => (owner ? "premium" : access.data.find((a) => a.programme === p)?.plan ?? "free");
  return { supabase, user, role: owner ? ("owner" as const) : ("student" as const), plans: { learning: plan("learning"), simulation: plan("simulation") } };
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

/** Every lesson of one course, or of all of them, locked ones included. */
export async function loadOutline(supabase: Supabase, course?: string) {
  const { data, error } = await supabase.rpc("course_outline", course ? { only_course: course } : {});
  if (error) throw new Error("Could not load the lessons", { cause: error });
  return data as Lesson[];
}

/** A course with its lessons, or "not found". The database decides what this person may see. */
export async function loadCourse(supabase: Supabase, id: string) {
  if (!UUID.test(id)) notFound();
  const [course, lessons] = await Promise.all([supabase.from("courses").select("id, title, summary, published, programme").eq("id", id).maybeSingle(), loadOutline(supabase, id)]);
  if (course.error) throw new Error("Could not load the course", { cause: course.error });
  if (!course.data) notFound();
  return { ...course.data, programme: course.data.programme as Subject, lessons };
}

export type Assessment = { id: string; course_id: string; title: string; description: string; plan: Plan; opens_at: string | null; closes_at: string | null; published: boolean };
export type Paper = { assessment_id: string; sent_at: string; marked: boolean; points: number | null; out_of: number };
/** Published assessments this person can take, with what they have already sent. */
export async function loadAssessments(supabase: Supabase, course?: string) {
  let ask = supabase.from("assessments").select("id, course_id, title, description, plan, opens_at, closes_at, published").eq("published", true).order("closes_at");
  if (course) ask = ask.eq("course_id", course);
  const [list, papers] = await Promise.all([ask, supabase.rpc("my_papers")]);
  if (list.error || papers.error) throw new Error("Could not load the assessments", { cause: list.error ?? papers.error });
  return (list.data as Assessment[]).map((a) => ({ ...a, paper: (papers.data as Paper[]).find((p) => p.assessment_id === a.id) }));
}
/** What a student should be told about an assessment right now. */
export function assessmentState(a: Assessment & { paper?: Paper }, now = Date.now()) {
  if (a.paper) return { can: false, text: a.paper.marked ? `You scored ${a.paper.points} of ${a.paper.out_of}` : "Sent. Your tutor is marking it" };
  if (a.opens_at && Date.parse(a.opens_at) > now) return { can: false, text: `Opens ${showTime(a.opens_at)}` };
  if (a.closes_at && Date.parse(a.closes_at) <= now) return { can: false, text: "Closed" };
  return { can: true, text: a.closes_at ? `Open until ${showTime(a.closes_at)}` : "Open now" };
}
