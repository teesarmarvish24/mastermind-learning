import Link from "next/link";
import { ANSYS_LMS_URL, CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site-config";
import { VERTICALS } from "@/lib/verticals";

const SITE_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SOCIALS = [
  { label: "Instagram", href: SOCIAL_LINKS.instagram },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin },
  { label: "Twitter", href: SOCIAL_LINKS.twitter },
];

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-white">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div
              style={{ width: 30, height: 30, background: "linear-gradient(135deg, #6A93BE, #1E3F66)" }}
              className="rounded-[8px] flex items-center justify-center text-white font-display font-bold text-xs"
            >
              M
            </div>
            <span className="font-display font-semibold text-white text-base">Mastermind Solutions</span>
          </div>
          <p className="text-navy-300 text-sm leading-relaxed max-w-xs">
            One practice-first method, applied to learning, business systems and engineering simulation.
          </p>
        </div>

        <div>
          <p className="text-white font-semibold text-sm mb-4">Part of Mastermind Solutions</p>
          <ul className="space-y-2.5">
            {VERTICALS.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors">
                  {v.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold text-sm mb-4">Site</p>
          <ul className="space-y-2.5">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold text-sm mb-4">Student access</p>
          <ul className="space-y-2.5">
            <li>
              <a
                href={ANSYS_LMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors"
              >
                Simulation Mastery login
              </a>
            </li>
            <li>
              <Link href="/login" className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors">
                Learning login
              </Link>
            </li>
            <li>
              <Link href="/signup" className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors">
                Learning sign up
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold text-sm mb-4">Get in touch</p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="focus-ring link-fade text-navy-300 hover:text-white text-sm transition-colors block mb-4"
          >
            {CONTACT_EMAIL}
          </a>
          <div className="flex gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="focus-ring link-fade w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-navy-300 hover:text-white hover:border-white/40 transition-colors text-xs font-semibold"
              >
                {s.label[0]}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-navy-400">
          <p>&copy; {new Date().getFullYear()} Mastermind Solutions. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
