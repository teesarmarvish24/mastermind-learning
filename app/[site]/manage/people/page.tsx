import type { Metadata } from "next";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import CopyLink from "@/components/CopyLink";
import PlanSelect from "@/components/PlanSelect";
import { showTime } from "@/lib/days";
import { teacher } from "@/lib/learning";
import { PLAN_NAMES, type Plan } from "@/lib/plans";
import { closeJoinLink, createJoinLink, setPlan } from "../actions";

export const metadata: Metadata = { title: "People", robots: { index: false } };
type Person = { user_id: string; full_name: string | null; email: string; joined_at: string; plan: Plan; lessons_done: number; quiz_percent: number | null; minutes: number; last_active: string | null };
const day = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default async function PeoplePage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params, { supabase, subject } = await teacher(site, "/people");
  const [people, links] = await Promise.all([
    supabase.rpc("list_people", { which: subject }),
    supabase.from("learning_join_links").select("id, code, uses, max_uses, expires_at, plan").eq("active", true).eq("programme", subject).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }),
  ]);
  if (people.error || links.error) throw new Error("Could not load the people", { cause: people.error ?? links.error });
  const list = people.data as Person[];
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site={site} here="people" />
      <h1 className="title-big mb-8">People ({list.length})</h1>
      <div className="space-y-8">
        <section className="panel">
          <ul className="divide-y divide-navy-200">
            {list.map((s) => (
              <li key={s.user_id}><details>
                <summary className="focus-ring cursor-pointer py-4"><span className="font-semibold text-lg break-words">{s.full_name || "No name given"}</span> <span className="text-navy-700 break-all">{s.email}</span>
                  <span className="block text-navy-700">{PLAN_NAMES[s.plan]}. {s.lessons_done} {s.lessons_done === 1 ? "lesson" : "lessons"} finished, {s.quiz_percent === null ? "no quiz yet" : `${s.quiz_percent}% in quizzes`}, {s.minutes} {s.minutes === 1 ? "minute" : "minutes"} in lessons, {s.last_active ? `last active ${showTime(s.last_active)}` : `joined ${day(s.joined_at)}`}</span></summary>
                <ActionForm action={setPlan} label="Save plan" className="flex flex-wrap items-end gap-3 pb-5"><input type="hidden" name="person" value={s.user_id} /><input type="hidden" name="which" value={subject} /><PlanSelect name="new_plan" label="Plan" value={s.plan} /></ActionForm>
              </details></li>
            ))}
            {!list.length && <li className="py-3">Nobody has an account here yet.</li>}
          </ul>
        </section>
        <section className="panel">
          <h2 className="title-mid">Join links</h2>
          <p className="text-navy-700 mt-2 mb-4 max-w-2xl">For people who have already paid. Opening the link gives them the plan you choose here. Each link works for 30 days or until its places are used.</p>
          <ul className="divide-y divide-navy-200 mb-8">
            {links.data.map((l) => <li key={l.id} className="py-4 flex flex-wrap items-center justify-between gap-3"><span><span className="font-semibold">{PLAN_NAMES[l.plan as Plan]}</span><br />{l.uses} of {l.max_uses} places used, until {day(l.expires_at)}</span><span className="flex items-center gap-2"><CopyLink path={`/${site}/join/${l.code}`} /><ActionForm action={closeJoinLink} label="Close link" quiet><input type="hidden" name="id" value={l.id} /></ActionForm></span></li>)}
            {!links.data.length && <li className="py-3">No open links.</li>}
          </ul>
          <ActionForm action={createJoinLink} label="Create join link" className="flex flex-wrap items-end gap-3"><input type="hidden" name="programme" value={subject} /><PlanSelect name="plan" label="Plan" value="basic" noFree /><label className="label">Number of students<input name="max_uses" type="number" min={1} max={500} defaultValue={30} required className="field" /></label></ActionForm>
        </section>
      </div>
    </div>
  );
}
