import Link from "next/link";
import PauseButton from "@/components/stage/PauseButton";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site-config";
import { SITES, type Site } from "@/lib/sites";
import Logo from "./Logo";

const link = "focus-ring inline-block py-1.5 text-navy-200 hover:text-white transition-colors";

export default function Footer({ site, name }: { site: Site; name: string }) {
  const part = SITES[site];
  return (
    <footer className="on-navy print:hidden">
      <div className="wrap pt-16 pb-10">
        <div className="grid lg:grid-cols-[5fr_7fr] gap-12 items-start">
          <div><Link href={part.home} className="focus-ring inline-block"><Logo name={site} className="w-64 sm:w-80 h-auto" /></Link><p className="mt-6 text-lg text-navy-100">{part.line}</p>{CONTACT_EMAIL && <p className="mt-3"><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link text-lg break-words">{CONTACT_EMAIL}</a></p>}</div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-1">{part.foot.map(([label, href]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}</ul>
        </div>
        <div className="mt-14 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-navy-200">
          <p>&copy; {new Date().getFullYear()} {name}{site !== "solutions" && <>. Part of <Link href="/" className="focus-ring underline underline-offset-4 inline-block py-1.5">Mastermind Solutions</Link></>}</p>
          {SOCIAL_LINKS.length > 0 && <p className="flex gap-5">{SOCIAL_LINKS.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer" className={link}>{n}</a>)}</p>}
          <PauseButton />
        </div>
      </div>
    </footer>
  );
}
