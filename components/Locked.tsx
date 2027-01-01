import Link from "next/link";
import { PLAN_NAMES, type Plan, type Programme } from "@/lib/plans";

/** Says what a higher plan adds, in the place where it would be. */
export default function Locked({ plan, programme, children }: { plan: Plan; programme: Programme; children: React.ReactNode }) {
  return <><p className="text-lg max-w-[40rem]">{children}</p><Link href={`/plans/${programme}?plan=${plan}#ask`} className="btn btn-navy focus-ring mt-5">Ask for {PLAN_NAMES[plan]}</Link></>;
}
