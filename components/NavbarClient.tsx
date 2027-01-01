"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import LogoutButton from "./LogoutButton";
import { ANSYS_LMS_LOGIN_URL } from "@/lib/site-config";
import { VERTICALS, verticalForPath } from "@/lib/verticals";

const NAV_LINKS = [
  ...VERTICALS.map(({ label, href }) => ({ label, href: href as string })),
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NavbarClient({
  hasLogo,
  user,
}: {
  hasLogo: boolean;
  user: { email?: string } | null;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const vertical = verticalForPath(pathname || "/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the page changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const linkCls =
    "focus-ring link-fade rounded-md px-3 py-2 text-sm font-medium text-navy-800 hover:text-navy-950 transition-colors";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled || mobileOpen ? "bg-white/95 backdrop-blur border-navy-200" : "bg-white border-transparent"
      }`}
    >
      <nav className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 focus-ring rounded-md link-fade">
          {hasLogo ? (
            <Image src="/logo.png" alt="" width={34} height={34} className="object-contain" priority />
          ) : (
            <div
              style={{ width: 34, height: 34 }}
              className="rounded-lg bg-navy-800 flex items-center justify-center text-white font-display font-bold text-sm"
            >
              M
            </div>
          )}
          <span className="leading-none">
            <span className="block font-display font-bold text-navy-950 text-[1.05rem] tracking-tight leading-none">
              Mastermind Solutions
            </span>
            {vertical && <span className="block text-navy-700 font-semibold text-xs mt-1">{vertical.label}</span>}
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={`${linkCls} aria-[current=page]:underline underline-offset-8 decoration-2`}>
              {l.label}
            </Link>
          ))}

          <div className="ml-2 flex items-center gap-2">
            {user ? (
              <>
                <Link href="/dashboard" className={linkCls}>
                  Dashboard
                </Link>
                <Link href="/tutorials" className={`${linkCls} hidden xl:block`}>
                  Tutorials
                </Link>
                <LogoutButton variant="light" />
              </>
            ) : (
              <div className="relative group">
                <Link
                  href="/login"
                  className="focus-ring btn-press rounded-md px-4 py-2 text-sm font-semibold text-white bg-navy-800 hover:bg-navy-950 transition-colors inline-block"
                >
                  Log in
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="focus-ring lg:hidden relative w-11 h-11 flex items-center justify-center text-navy-950"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
          <div className="relative w-6 h-5">
            <span
              className={`absolute left-0 top-0 w-6 h-0.5 bg-navy-950 transition-all duration-300 ${
                mobileOpen ? "top-1/2 -translate-y-1/2 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 -translate-y-1/2 w-6 h-0.5 bg-navy-950 transition-opacity duration-200 ${
                mobileOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 bottom-0 w-6 h-0.5 bg-navy-950 transition-all duration-300 ${
                mobileOpen ? "bottom-1/2 translate-y-1/2 -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </nav>

      {/* Mobile full-screen overlay */}
      <div
        id="mobile-menu"
        className={`lg:hidden fixed inset-0 top-16 bg-white transition-all duration-300 ease-out ${
          mobileOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex flex-col px-6 py-8 gap-1 h-full overflow-y-auto">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="focus-ring text-navy-950 font-display text-2xl font-bold py-4 border-b border-navy-200"
            >
              {l.label}
            </Link>
          ))}

          <div className="mt-6 flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn btn-navy"
                >
                  Go to dashboard
                </Link>
                <LogoutButton variant="block" />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn btn-navy"
                >
                  Log in to Learning
                </Link>
                <a
                  href={ANSYS_LMS_LOGIN_URL}
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn btn-plain"
                >
                  Log in to Simulation Mastery
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
