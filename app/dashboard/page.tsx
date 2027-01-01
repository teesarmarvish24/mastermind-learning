import Link from "next/link";
import ProgressBar from "@/components/ProgressBar";
import Timetable from "@/components/Timetable";
import { learningVisitor, loadClasses, loadDone, loadOutline } from "@/lib/learning";
import { PLAN_NAMES } from "@/lib/plans";
import { PERRIO } from "@/lib/site-config";
import { modules } from "@/lib/modules-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user, role, plans } = await learningVisitor("/dashboard");
  const [{ data: progress }, { data, error }, classes, done, lessons] = await Promise.all([
    supabase.from("user_progress").select("module_slug, completed, completed_at").eq("user_id", user.id),
    supabase.from("courses").select("id, title").eq("published", true).order("created_at"),
    loadClasses(supabase),
    loadDone(supabase, user.id),
    loadOutline(supabase),
  ]);
  if (error) throw new Error("Could not load courses", { cause: error });
  const courses = data ?? [];

  const completedSlugs = new Set(
    (progress || []).filter((p) => p.completed).map((p) => p.module_slug)
  );
  const completedCount = completedSlugs.size;
  const totalCount = modules.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  const distinctDays = new Set(
    (progress || [])
      .filter((p) => p.completed_at)
      .map((p) => new Date(p.completed_at as string).toDateString())
  );

  const nextModule = modules.find((m) => !completedSlugs.has(m.slug));
  const firstName = (user.user_metadata?.full_name as string)?.split(" ")[0] || "there";

  return (
    <div className="wrap py-10 lg:py-14">
      <h1 className="title-big mb-8">Welcome back, {firstName}</h1>
      {classes.length > 0 && <section className="panel mb-8"><h2 className="title-mid mb-5">Live classes</h2><Timetable classes={classes} /></section>}

      <section className="panel mb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2 className="title-mid">My courses</h2>
          {role === "owner" && <Link href="/tutorials/manage" className="focus-ring text-navy-800 font-semibold underline">Manage tutorials</Link>}
          {role !== "owner" && <p>Tutorials: <strong>{PLAN_NAMES[plans.learning]}</strong>. Ansys: <strong>{PLAN_NAMES[plans.simulation]}</strong>. <Link href="/plans/learning" className="focus-ring plain-link inline-block py-2 ml-2">See plans</Link></p>}
        </div>
        {courses.length ? (
          <ul className="divide-y divide-navy-200">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/tutorials/${c.id}`} className="focus-ring grid sm:grid-cols-[1fr_16rem] gap-x-8 gap-y-2 py-5"><span className="font-semibold text-lg break-words min-w-0">{c.title}</span><ProgressBar done={lessons.filter((l) => l.course_id === c.id && done.has(l.id)).length} total={lessons.filter((l) => l.course_id === c.id).length} /></Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-navy-700">No course has been published yet, so check back soon.</p>}
        <Link href="/tutorials" className="focus-ring btn btn-navy mt-6">Open my courses</Link>
      </section>

      <section className="panel mb-8">
        <h2 className="title-mid mb-3">Study tools</h2>
        <p><Link href="/learning/planner" className="focus-ring plain-link inline-block py-2 mr-6">Study planner</Link><Link href="/learning/grades" className="focus-ring plain-link inline-block py-2">Grade calculator</Link></p>
      </section>

      <section className="panel">
        <h2 className="title-mid mb-3">{PERRIO.title}</h2>
        {!PERRIO.open ? (
          <p className="text-navy-700 max-w-xl">Coming soon. A course on how to study.</p>
        ) : (
          <>
          <div className="grid sm:grid-cols-3 gap-5 mb-10">
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-600 mb-1">Modules completed</p>
              <p className="font-display text-3xl font-semibold text-navy-950">
                {completedCount} / {totalCount}
              </p>
            </div>
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-600 mb-1">Overall progress</p>
              <p className="font-display text-3xl font-semibold text-navy-950">{percent}%</p>
            </div>
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-600 mb-1">Active days</p>
              <p className="font-display text-3xl font-semibold text-navy-950">
                {distinctDays.size}
              </p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-navy-100 rounded-full overflow-hidden mb-10">
            <div
              className="bar-fill h-full"
              style={{ width: `${percent}%`, background: "linear-gradient(90deg, #3A5496, #0A1533)" }}
            />
          </div>

          {nextModule ? (
            <div
              className="rounded-2xl p-7 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              style={{ background: "#142656" }}
            >
              <div>
                <p className="text-navy-200 text-sm font-semibold uppercase tracking-wide mb-1">
                  Continue your journey
                </p>
                <h3 className="font-display text-xl font-semibold text-white">
                  Module {nextModule.number}: {nextModule.title}
                </h3>
              </div>
              <Link
                href={`/modules/${nextModule.slug}`}
                className="focus-ring btn-press shrink-0 rounded-md bg-white text-navy-950 font-bold px-6 py-3 text-center"
              >
                Start practice
              </Link>
            </div>
          ) : (
            <div
              className="rounded-2xl p-7 mb-10 text-center"
              style={{ background: "#142656" }}
            >
              <p className="text-white font-bold mb-1">All {totalCount} modules complete</p>
              <p className="text-navy-200 text-sm">
                You&rsquo;ve finished the full PERRIO system. Revisit any module anytime.
              </p>
            </div>
          )}

          <h3 className="font-display text-xl font-semibold text-navy-950 mb-4">
            Your modules
          </h3>
          <div className="space-y-3">
            {modules.map((m) => {
              const isDone = completedSlugs.has(m.slug);
              return (
                <Link
                  key={m.slug}
                  href={`/modules/${m.slug}`}
                  className="row-hover focus-ring flex items-center justify-between rounded-xl border-[1.5px] border-navy-100 px-5 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-9 h-9 rounded-md flex items-center justify-center font-display font-semibold text-sm shrink-0"
                      style={
                        isDone
                          ? { background: "#142656", color: "#fff", boxShadow: "0 4px 12px -3px rgba(30,63,102,0.5)" }
                          : { background: "#F4F6FB", color: "#8197CB" }
                      }
                    >
                      {isDone ? "✓" : m.number}
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">{m.title}</p>
                      <p className="text-sm text-navy-600">{m.stage}</p>
                    </div>
                  </div>
                  <span className="text-navy-600 text-sm">{isDone ? "Review" : "Start"} &rarr;</span>
                </Link>
              );
            })}
          </div>
          </>
        )}
      </section>
    </div>
  );
}
