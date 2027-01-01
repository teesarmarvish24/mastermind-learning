"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITES, type Site } from "@/lib/sites";
import { useSignedIn } from "@/lib/use-signed-in";
import Finder from "./Finder";
import Logo from "./Logo";
import LogoutButton from "./LogoutButton";

/** One organisation’s menu. Inside an account it shows the pages of that account instead. */
export default function Nav({ site }: { site: Site }) {
  const path = usePathname() || "/", part = SITES[site], signedIn = useSignedIn();
  const inside = "portal" in part && new RegExp(`^${part.home}/(portal|manage)`).test(path);
  const links: readonly (readonly [string, string])[] = inside ? part.portal : part.menu;
  const account = `${part.home}/portal`, hasAccounts = site !== "solutions";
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

  const enter = signedIn
    ? <>{!inside && <Link href={account} className="btn focus-ring lg:!min-h-11 lg:!px-5">My account</Link>}<LogoutButton home={part.home} /></>
    : <Link href={`${part.home}/login`} className="btn focus-ring lg:!min-h-11 lg:!px-5">Log in</Link>;
  return (
    <header className={`on-navy fixed inset-x-0 top-0 z-50 transition-transform duration-300 focus-within:translate-y-0 print:hidden ${away && !open ? "-translate-y-full" : ""}`}>
      <nav aria-label="Main" className="wrap h-[5rem] flex items-center justify-between gap-4">
        <Link href={part.home} className="focus-ring rounded-sm shrink-0"><Logo name={site} className={`w-auto ${hasAccounts ? "h-[3.9rem]" : "h-[3.2rem]"}`} /></Link>
        <div className="flex items-center gap-1 lg:gap-2">
          <div className="hidden lg:flex items-center">
            {links.map(([label, href]) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="focus-ring group relative px-3 py-2.5 font-semibold whitespace-nowrap">
                {label}<span aria-hidden="true" className="absolute left-3 right-3 bottom-1.5 h-[3px] -skew-x-[22deg] bg-flame origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
              </Link>
            ))}
          </div>
          <Finder site={site} />
          {hasAccounts && <div className="hidden lg:flex items-center gap-2 ml-1 whitespace-nowrap">{enter}</div>}
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="focus-ring lg:hidden w-11 h-11 grid place-items-center">{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
        </div>
      </nav>
      <div id="mobile-menu" className={`on-navy lg:hidden fixed inset-x-0 top-[5rem] h-[calc(100dvh-5rem)] overflow-y-auto px-5 pb-8 transition-[opacity,visibility] duration-200 ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        {([["Home", part.home], ...links] as const).map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="focus-ring block font-display text-4xl py-3.5 border-b border-white/15">{label}</Link>)}
        {hasAccounts && <div className="grid gap-3 mt-7">{enter}</div>}
      </div>
    </header>
  );
}
