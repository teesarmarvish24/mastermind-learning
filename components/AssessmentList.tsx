import Link from "next/link";
import { assessmentState, type Assessment, type Paper } from "@/lib/learning";

export default function AssessmentList({ items, home }: { items: (Assessment & { paper?: Paper })[]; home: string }) {
  return <ul className="divide-y divide-navy-200">{items.map((a) => { const state = assessmentState(a); return <li key={a.id}><Link href={`${home}/assessment/${a.id}`} className="focus-ring group block py-4"><span className="font-semibold text-lg break-words group-hover:underline underline-offset-4">{a.title}</span><span className={`block ${state.can ? "text-accent font-semibold" : "text-navy-700"}`}>{state.text}</span></Link></li>; })}</ul>;
}
