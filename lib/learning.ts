import "server-only";
import { notFound, redirect } from "next/navigation";
import { showTime } from "@/lib/days";
import type { Plan } from "@/lib/plans";
import { isSchool, orgFor, PROGRAMME, SITES, siteForPath, type School, type Subject } from "@/lib/sites";
import { createClient } from "@/lib/supabase/server";

/** A lesson as anyone may see it: what it is called and which plan opens it. */
export type Lesson = { id: string; course_id: string; title: string; position: number; published: boolean; plan: Plan; video_plan: Plan; has_video: boolean; has_notes: boolean; files: number; open: boolean };
export type LessonFile = { id: string; file_name: string; mime_type: string; size_bytes: number; plan: Plan };

/** The signed-in person. Without one, the log-in page of the organisation the address belongs to. */
export async function signedIn(path: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { const site = siteForPath(path); redirect(`/${site === "solutions" ? "learning" : site}/login?redirectedFrom=${encodeURIComponent(path)}`); };
  return { supabase, user };
}

/** The signed-in person and their plan at one school. Everyone with an account is on Free. */
export async function student(site: string, page = "") {
  if (!isSchool(site)) notFound();
  const home = `/${site}/portal`, { supabase, user } = await signedIn(home + page), subject: Subject = PROGRAMME[site];
  const [member, access] = await Promise.all([
    supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("course_access").select("plan").eq("user_id", user.id).eq("programme", subject).maybeSingle(),
  ]);
  if (member.error || access.error) throw new Error("Could not check the plan", { cause: member.error ?? access.error });
  const owner = member.data?.role === "owner";
  // The first visit puts the person on this school’s list
  if (!owner && !access.data) await supabase.rpc("enter_programme", { which: subject });
  return { supabase, user, site: site as School, subject, home, owner, plan: (owner ? "premium" : access.data?.plan ?? "free") as Plan };
}

/** Owner-only pages and actions. Everyone else is told the page does not exist. */
export async function requireOwner(path: string) {
  const visitor = await signedIn(path);
  const { data, error } = await visitor.supabase.from("learning_members").select("role").eq("user_id", visitor.user.id).maybeSingle();
  if (error) throw new Error("Could not check who is asking", { cause: error });
  if (data?.role !== "owner") notFound();
  return visitor;
}
/** The same, for the pages that run one school. */
export async function teacher(site: string, page = "") {
  if (!isSchool(site)) notFound();
  const home = `/${site}/manage`;
  return { ...(await requireOwner(home + page)), site: site as School, subject: PROGRAMME[site] as Subject, home, portal: `/${site}/portal` };
}

export type Supabase = Awaited<ReturnType<typeof createClient>>;
export type LiveClass = { id: string; title: string; starts_at: string; minutes: number; join_url: string; cancelled: boolean; course_id: string };

/** Courses of one school. The database leaves out drafts for everyone but the owner. */
export async function loadCourses(supabase: Supabase, subject: Subject) {
  const { data, error } = await supabase.from("courses").select("id, title, summary, published").eq("programme", subject).order("created_at");
  if (error) throw new Error("Could not load the courses", { cause: error });
  return data as { id: string; title: string; summary: string; published: boolean }[];
}

/** Classes of these courses that have not finished yet, soonest first. */
export async function loadClasses(supabase: Supabase, courses: string[]) {
  // The longest class is eight hours, so anything that started earlier is over.
  const ask = supabase.from("live_classes").select("id, title, starts_at, minutes, join_url, cancelled, course_id").gt("starts_at", new Date(Date.now() - 8 * 3_600_000).toISOString()).order("starts_at").limit(100);
  const { data, error } = await ask;
  if (error) throw new Error("Could not load the timetable", { cause: error });
  return (data as LiveClass[]).filter((c) => courses.includes(c.course_id) && Date.parse(c.starts_at) + c.minutes * 60_000 > Date.now());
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

/** A course of this school with its lessons, or "not found". The other school’s courses are sent to their own address. */
export async function loadCourse(supabase: Supabase, id: string, subject: Subject, page: (home: string) => string) {
  if (!UUID.test(id)) notFound();
  const [course, lessons] = await Promise.all([supabase.from("courses").select("id, title, summary, published, programme").eq("id", id).maybeSingle(), loadOutline(supabase, id)]);
  if (course.error) throw new Error("Could not load the course", { cause: course.error });
  if (!course.data) notFound();
  if (course.data.programme !== subject) redirect(page(SITES[orgFor(course.data.programme)].home));
  return { ...course.data, lessons };
}

export type Assessment = { id: string; course_id: string; title: string; description: string; plan: Plan; opens_at: string | null; closes_at: string | null; published: boolean };
export type Paper = { assessment_id: string; sent_at: string; marked: boolean; points: number | null; out_of: number };
/** Published assessments this person can take, with what they have already sent. */
export async function loadAssessments(supabase: Supabase, courses: string[]) {
  const ask = supabase.from("assessments").select("id, course_id, title, description, plan, opens_at, closes_at, published").eq("published", true).order("closes_at");
  const [list, papers] = await Promise.all([ask, supabase.rpc("my_papers")]);
  if (list.error || papers.error) throw new Error("Could not load the assessments", { cause: list.error ?? papers.error });
  return (list.data as Assessment[]).filter((a) => courses.includes(a.course_id)).map((a) => ({ ...a, paper: (papers.data as Paper[]).find((p) => p.assessment_id === a.id) }));
}
/** What a student should be told about an assessment right now. */
export function assessmentState(a: Assessment & { paper?: Paper }, now = Date.now()) {
  if (a.paper) return { can: false, text: a.paper.marked ? `You scored ${a.paper.points} of ${a.paper.out_of}` : "Sent. Your tutor is marking it" };
  if (a.opens_at && Date.parse(a.opens_at) > now) return { can: false, text: `Opens ${showTime(a.opens_at)}` };
  if (a.closes_at && Date.parse(a.closes_at) <= now) return { can: false, text: "Closed" };
  return { can: true, text: a.closes_at ? `Open until ${showTime(a.closes_at)}` : "Open now" };
}
