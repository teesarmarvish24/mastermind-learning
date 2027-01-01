import { PLAN_NAMES, PLANS, type Plan } from "@/lib/plans";

/** A plan to choose from, for forms. */
export default function PlanSelect({ name, label, value, noFree }: { name: string; label: string; value: Plan; noFree?: boolean }) {
  return <label className="block text-sm font-semibold text-navy-700">{label}<select name={name} defaultValue={value} className="mt-1.5 w-full min-h-11 rounded-md border-[1.5px] border-navy-200 bg-white px-3.5 py-2.5 text-navy-900 font-normal">{PLANS.filter((p) => !noFree || p !== "free").map((p) => <option key={p} value={p}>{PLAN_NAMES[p]}</option>)}</select></label>;
}
