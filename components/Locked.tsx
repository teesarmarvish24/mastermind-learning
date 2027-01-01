import Link from "next/link";
import { PLAN_NAMES, type Plan } from "@/lib/plans";
import type { Org } from "@/lib/sites";

/** Says what a higher plan adds, in the place where it would be. */
export default function Locked({ plan, site, children }: { plan: Plan; site: Org; children: React.ReactNode }) {
  return <><p className="text-lg max-w-[40rem]">{children}</p><Link href={`/${site}/plans?plan=${plan}#ask`} className="btn btn-navy focus-ring mt-5">Ask for {PLAN_NAMES[plan]}</Link></>;
}
