import Link from "next/link";
import PauseButton from "@/components/stage/PauseButton";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site-config";
import Logo from "./Logo";

const GROUPS: [string, [string, string][]][] = [
  ["Learning", [["Online tutorials", "/learning"], ["Study planner", "/learning/planner"], ["Grade calculator", "/learning/grades"], ["Plans", "/plans/learning"], ["Student log in", "/login"]]],
  ["ScaleUp", [["Business systems", "/scaleup"], ["Business check", "/scaleup/check"], ["Delivery dates", "/scaleup/delivery-dates"], ["Plans", "/plans/scaleup"], ["Business log in", "/business/login"]]],
  ["Simulation Mastery", [["Ansys training", "/simulation-mastery"], ["Beam calculator", "/simulation-mastery/beam"], ["First mesh layer", "/simulation-mastery/first-layer"], ["Ansys plans", "/plans/simulation"]]],
  ["Mastermind", [["About", "/about"], ["Contact", "/contact"], ["Privacy", "/privacy"]]],
];
const link = "focus-ring inline-block py-1.5 text-navy-200 hover:text-white transition-colors";

export default function Footer() {
  return (
    <footer className="on-navy">
      <div className="wrap pt-20 pb-10">
        <div className="grid lg:grid-cols-[5fr_8fr] gap-14">
          <div><Link href="/" className="focus-ring inline-block"><Logo name="solutions" className="w-64 sm:w-80 h-auto" /></Link><p className="mt-8"><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link text-lg break-words">{CONTACT_EMAIL}</a></p></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {GROUPS.map(([name, links]) => <div key={name}><p className="font-display text-xl mb-2">{name}</p><ul>{links.map(([label, href]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}</ul></div>)}
          </div>
        </div>
        <div className="mt-16 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-navy-200">
          <p>&copy; {new Date().getFullYear()} Mastermind Solutions</p>
          <p className="flex gap-5">{([["Instagram", SOCIAL_LINKS.instagram], ["LinkedIn", SOCIAL_LINKS.linkedin], ["X", SOCIAL_LINKS.twitter]] as const).map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer" className={link}>{n}</a>)}</p>
          <PauseButton />
        </div>
      </div>
    </footer>
  );
}
