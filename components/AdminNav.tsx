import Link from "next/link";
import { ORGS, SITES, type Site } from "@/lib/sites";

const PAGES = { school: [["", "Waiting"], ["courses", "Courses"], ["classes", "Classes and news"], ["people", "People"]], scaleup: [["", "Waiting"], ["meetings", "Meetings"]] } as const;

/** For the owner: which organisation they are running, and its pages. */
export default function AdminNav({ site, here }: { site: string; here?: string }) {
  const pages = site === "scaleup" ? PAGES.scaleup : site === "solutions" ? [] : PAGES.school;
  return (
    <div className="mb-8">
      <nav aria-label="Organisations you run" className="flex flex-wrap items-center gap-x-5 text-sm text-navy-700"><span>You run</span>{(["solutions", ...ORGS] as Site[]).map((s) => <Link key={s} href={s === "solutions" ? "/admin" : `/${s}/manage`} aria-current={s === site ? "true" : undefined} className="focus-ring py-2 underline-offset-4 hover:underline aria-[current]:font-bold aria-[current]:text-navy-950">{s === "solutions" ? "All" : SITES[s].short}</Link>)}</nav>
      {pages.length > 0 && <nav aria-label="Pages for running this site" className="flex flex-wrap gap-x-6 border-b border-navy-300">{pages.map(([path, name]) => <Link key={path} href={`/${site}/manage${path && `/${path}`}`} aria-current={path === (here ?? "") ? "page" : undefined} className="focus-ring inline-block py-3 -mb-px font-semibold border-b-4 border-transparent hover:border-navy-300 aria-[current=page]:border-flame">{name}</Link>)}</nav>}
    </div>
  );
}
