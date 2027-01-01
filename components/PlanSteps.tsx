import { Check } from "lucide-react";
import Link from "next/link";
import { FEATURES, includes, PLAN_NAMES, PLANS, type Plan, type Programme } from "@/lib/plans";

const LOOK: Record<Plan, string> = { free: "bg-white border border-navy-200 lg:min-h-[23rem]", basic: "bg-navy-100 lg:min-h-[29rem]", premium: "on-navy lg:min-h-[35rem]" };
const START: Record<Programme, string> = { learning: "/signup", simulation: "/signup?redirectedFrom=/tutorials", scaleup: "/business/signup" };

/** The three plans as three rising steps. Each one holds everything below it. */
export default function PlanSteps({ programme, mine }: { programme: Programme; mine?: Plan }) {
  return (
    <ol className="grid lg:grid-cols-3 gap-4 lg:gap-0 lg:items-end">
      {PLANS.map((plan, i) => (
        <li key={plan} className={`flex flex-col p-6 sm:p-8 rounded-xl lg:rounded-none lg:rounded-t-xl ${LOOK[plan]}`}>
          <h3 className="title-mid">{PLAN_NAMES[plan]}</h3>
          {i > 0 && <p className={`mt-2 ${plan === "premium" ? "text-navy-100" : "text-navy-800"}`}>Everything in {PLAN_NAMES[PLANS[i - 1]]}, and:</p>}
          <ul className="mt-5 mb-8 space-y-3">{FEATURES[programme].filter(([, p]) => p === plan).map(([what]) => <li key={what} className="grid grid-cols-[1.25rem_1fr] gap-3 text-lg leading-snug"><Check aria-hidden="true" size={19} className={`mt-1 ${plan === "premium" ? "text-flame" : "text-accent"}`} />{what}</li>)}</ul>
          <p className="mt-auto">
            {mine === plan ? <span className="inline-flex items-center min-h-[3.25rem] font-semibold">Your plan now</span>
              : mine && includes(mine, plan) ? <span className="inline-flex items-center min-h-[3.25rem]">Included in your plan</span>
              : plan === "free" ? <Link href={START[programme]} className="btn btn-plain focus-ring">Start free</Link>
              : <Link href={`/plans/${programme}?plan=${plan}#ask`} className={`focus-ring btn ${plan === "basic" ? "btn-navy" : ""}`}>Ask for {PLAN_NAMES[plan]}</Link>}
          </p>
        </li>
      ))}
    </ol>
  );
}
