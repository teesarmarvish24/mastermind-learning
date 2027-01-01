import { Lock } from "lucide-react";
import { PLAN_NAMES, type Plan } from "@/lib/plans";

/** Marks something that needs a higher plan. */
export default function PlanTag({ plan }: { plan: Plan }) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-accent"><Lock aria-hidden="true" size={14} />{PLAN_NAMES[plan]}</span>;
}
