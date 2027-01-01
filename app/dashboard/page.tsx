import Link from "next/link";
import { learningVisitor } from "@/lib/learning";
import { PERRIO } from "@/lib/site-config";
import { modules } from "@/lib/modules-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user, role } = await learningVisitor("/dashboard");
  const [{ data: progress }, { data, error }] = await Promise.all([
    supabase.from("user_progress").select("module_slug, completed, completed_at").eq("user_id", user.id),
    supabase.from("courses").select("id, title").eq("published", true).order("created_at"),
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
    <div className="animate-fadeUp max-w-5xl mx-auto px-5 sm:px-8 py-12">
      <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-1">
        Dashboard
      </p>
      <h1 className="font-display text-3xl font-semibold text-navy-950 mb-8">
        Welcome back, {firstName}
      </h1>

      <section className="mb-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2 className="font-display text-2xl font-semibold text-navy-950">Tutorials</h2>
          {role === "owner" && <Link href="/tutorials/manage" className="focus-ring text-navy-800 font-semibold underline">Manage tutorials</Link>}
        </div>
        {courses.length ? (
          <ul className="divide-y divide-navy-100 border-y border-navy-100">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/tutorials/${c.id}`} className="focus-ring block py-4 font-semibold text-navy-900 break-words">{c.title}</Link>
              </li>
            ))}
          </ul>
        ) : role ? (
          <p className="text-navy-700">You&rsquo;re in. No course has been published yet, so check back soon.</p>
        ) : (
          <p className="text-navy-700 max-w-xl">
            Enrolled in a tutorial? Open the join link your tutor sent you. To enrol,{" "}
            <Link href="/contact" className="focus-ring underline font-semibold">send us a message</Link>.
          </p>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-navy-950 mb-4">{PERRIO.title}</h2>
        {!PERRIO.open ? (
          <p className="text-navy-700 max-w-xl">Coming soon. A practice-first course on how to study, built around the PERRIO method.</p>
        ) : (
          <>
          <div className="grid sm:grid-cols-3 gap-5 mb-10">
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-400 mb-1">Modules completed</p>
              <p className="font-display text-3xl font-semibold text-navy-950">
                {completedCount} / {totalCount}
              </p>
            </div>
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-400 mb-1">Overall progress</p>
              <p className="font-display text-3xl font-semibold text-navy-950">{percent}%</p>
            </div>
            <div className="hover-lift rounded-xl border-[1.5px] border-navy-100 p-6">
              <p className="text-sm text-navy-400 mb-1">Active days</p>
              <p className="font-display text-3xl font-semibold text-navy-950">
                {distinctDays.size}
              </p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-navy-100 rounded-full overflow-hidden mb-10">
            <div
              className="bar-fill h-full"
              style={{ width: `${percent}%`, background: "linear-gradient(90deg, #2B5483, #0A1626)" }}
            />
          </div>

          {nextModule ? (
            <div
              className="rounded-2xl p-7 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              style={{ background: "linear-gradient(135deg, #16304E, #040A14)" }}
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
              style={{ background: "linear-gradient(135deg, #16304E, #040A14)" }}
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
                          ? { background: "linear-gradient(135deg, #1E3F66, #040A14)", color: "#fff", boxShadow: "0 4px 12px -3px rgba(30,63,102,0.5)" }
                          : { background: "#F4F8FC", color: "#6A93BE" }
                      }
                    >
                      {isDone ? "✓" : m.number}
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">{m.title}</p>
                      <p className="text-sm text-navy-400">{m.stage}</p>
                    </div>
                  </div>
                  <span className="text-navy-400 text-sm">{isDone ? "Review" : "Start"} &rarr;</span>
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
