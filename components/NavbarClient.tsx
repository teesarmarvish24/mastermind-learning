"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { VERTICALS, verticalForPath } from "@/lib/verticals";
import Finder from "./Finder";
import Logo from "./Logo";
import LogoutButton from "./LogoutButton";

const LINKS = [...VERTICALS.map(({ label, href }) => ({ label, href: href as string })), { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }];

export default function NavbarClient({ signedIn }: { signedIn: boolean }) {
  const path = usePathname() || "/", part = verticalForPath(path);
  const business = part?.slug === "scaleup", home = business ? "/business" : "/dashboard", door = business ? "/business/login" : "/login";
  const [open, setOpen] = useState(false), [wasAt, setWasAt] = useState(path), [away, setAway] = useState(false);
  if (wasAt !== path) { setWasAt(path); setOpen(false); setAway(false); }

  // Steps aside while you read down, and comes back as soon as you scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 8) return;
      setAway(now > last && now > 400); last = now;
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("keydown", onKey);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);

  return (
    <header className={`on-navy fixed inset-x-0 top-0 z-50 transition-transform duration-300 focus-within:translate-y-0 ${away && !open ? "-translate-y-full" : ""}`}>
      <nav aria-label="Main" className="wrap h-[5rem] flex items-center justify-between gap-4">
        <Link href={part ? part.href : "/"} className="focus-ring rounded-sm shrink-0"><Logo name={part?.slug ?? "solutions"} className={`w-auto ${part ? "h-[3.9rem]" : "h-[3.2rem]"}`} /></Link>
        <div className="flex items-center gap-1 lg:gap-2">
          <div className="hidden lg:flex items-center">
            {part && <Link href="/" className="focus-ring hidden xl:block px-3 py-2.5 text-navy-200 hover:text-white">All of Mastermind</Link>}
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} className="focus-ring group relative px-3 py-2.5 font-semibold whitespace-nowrap">
                {l.label}<span aria-hidden="true" className="absolute left-3 right-3 bottom-1.5 h-[3px] -skew-x-[22deg] bg-flame origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
              </Link>
            ))}
          </div>
          <Finder />
          <div className="hidden lg:flex items-center gap-2 ml-1 whitespace-nowrap">
            {signedIn ? <><Link href={home} className="focus-ring px-3 py-2.5 font-semibold">{business ? "My business" : "Dashboard"}</Link><LogoutButton /></> : <Link href={door} className="btn focus-ring !min-h-11 !px-5">Log in</Link>}
          </div>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="focus-ring lg:hidden w-11 h-11 grid place-items-center">{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
        </div>
      </nav>
      <div id="mobile-menu" className={`on-navy lg:hidden fixed inset-x-0 top-[5rem] h-[calc(100dvh-5rem)] overflow-y-auto px-5 pb-8 transition-[opacity,visibility] duration-200 ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        {[{ label: "Home", href: "/" }, ...LINKS].map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="focus-ring block font-display text-4xl py-3.5 border-b border-white/15">{l.label}</Link>)}
        <div className="grid gap-3 mt-7">
          {signedIn ? <><Link href={home} className="btn focus-ring">{business ? "My business" : "Go to dashboard"}</Link><LogoutButton /></> : <><Link href="/login" className="btn focus-ring">Student log in</Link><Link href="/business/login" className="btn btn-plain focus-ring">Business log in</Link></>}
        </div>
      </div>
    </header>
  );
}
