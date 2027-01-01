"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import LogoutButton from "./LogoutButton";
import { ANSYS_LMS_LOGIN_URL } from "@/lib/site-config";

const NAV_LINKS = [{ label: "Home", href: "/" }];

const PROGRAMME_LINKS = [
  { label: "Ansys Simulation Mastery", href: "/ansys-simulation-mastery" },
  { label: "Mastermind", href: "/mastermind" },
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
  const [programmesOpen, setProgrammesOpen] = useState(false);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isMarketingPage = ["/", "/mastermind", "/ansys-simulation-mastery", "/about", "/contact"].includes(
    pathname || ""
  );
  const solid = scrolled || !isMarketingPage;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menus when the page changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
    setProgrammesOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProgrammesOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setProgrammesOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const linkCls =
    "focus-ring link-fade rounded-md px-3 py-2 text-sm font-medium text-white/90 hover:text-white transition-colors";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        solid ? "bg-navy-950/95 backdrop-blur shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)]" : "bg-transparent"
      }`}
    >
      <nav className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 focus-ring rounded-md link-fade">
          {hasLogo ? (
            <Image src="/logo.png" alt="Mastermind Learning logo" width={34} height={34} className="object-contain" priority />
          ) : (
            <div
              style={{ width: 34, height: 34, background: "linear-gradient(135deg, #6A93BE, #1E3F66)" }}
              className="rounded-[9px] flex items-center justify-center text-white font-display font-bold text-sm"
            >
              ML
            </div>
          )}
          <span className="font-display font-semibold text-white text-base leading-none">
            Mastermind Learning
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkCls}>
              {l.label}
            </Link>
          ))}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProgrammesOpen((v) => !v)}
              aria-haspopup="true"
              aria-expanded={programmesOpen}
              className={`${linkCls} inline-flex items-center gap-1`}
            >
              Programmes
              <svg
                width="11"
                height="11"
                viewBox="0 0 12 12"
                fill="none"
                className={`transition-transform duration-200 ${programmesOpen ? "rotate-180" : ""}`}
              >
                <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {programmesOpen && (
              <div
                className="animate-fadeIn absolute left-0 top-full mt-2 w-64 rounded-xl border border-white/10 bg-navy-950 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] p-2"
                role="menu"
              >
                {PROGRAMME_LINKS.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    role="menuitem"
                    className="focus-ring row-hover-dark block rounded-lg px-3.5 py-3 text-sm font-medium text-white/90 hover:text-white transition-colors"
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/about" className={linkCls}>
            About
          </Link>
          <Link href="/contact" className={linkCls}>
            Contact
          </Link>

          <div className="ml-2 flex items-center gap-2">
            {user ? (
              <>
                <Link href="/dashboard" className={linkCls}>
                  Dashboard
                </Link>
                <Link href="/modules" className={linkCls}>
                  Modules
                </Link>
                <LogoutButton variant="dark" />
              </>
            ) : (
              <div className="relative group">
                <Link
                  href="/login"
                  className="focus-ring btn-press rounded-md px-4 py-2 text-sm font-semibold text-navy-950 bg-white hover:bg-navy-100 transition-colors inline-block"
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
          className="focus-ring md:hidden relative w-10 h-10 flex items-center justify-center text-white"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
          <div className="relative w-6 h-5">
            <span
              className={`absolute left-0 top-0 w-6 h-[1.5px] bg-white transition-all duration-300 ${
                mobileOpen ? "top-1/2 -translate-y-1/2 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 -translate-y-1/2 w-6 h-[1.5px] bg-white transition-opacity duration-200 ${
                mobileOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 bottom-0 w-6 h-[1.5px] bg-white transition-all duration-300 ${
                mobileOpen ? "bottom-1/2 translate-y-1/2 -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </nav>

      {/* Mobile full-screen overlay */}
      <div
        id="mobile-menu"
        className={`md:hidden fixed inset-0 top-16 bg-navy-950 transition-all duration-300 ease-out ${
          mobileOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex flex-col px-6 py-8 gap-1 h-full overflow-y-auto">
          <Link href="/" onClick={() => setMobileOpen(false)} className="focus-ring text-white text-lg font-medium py-4 border-b border-white/10">
            Home
          </Link>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider pt-5 pb-1">Programmes</p>
          {PROGRAMME_LINKS.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              onClick={() => setMobileOpen(false)}
              className="focus-ring text-white text-lg font-medium py-4 border-b border-white/10"
            >
              {p.label}
            </Link>
          ))}
          <Link href="/about" onClick={() => setMobileOpen(false)} className="focus-ring text-white text-lg font-medium py-4 border-b border-white/10">
            About
          </Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)} className="focus-ring text-white text-lg font-medium py-4 border-b border-white/10">
            Contact
          </Link>

          <div className="mt-6 flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn-press text-center rounded-[9px] bg-white text-navy-950 font-bold px-8 py-4 text-[15px]"
                >
                  Go to dashboard
                </Link>
                <LogoutButton variant="dark-block" />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn-press text-center rounded-[9px] bg-white text-navy-950 font-bold px-8 py-4 text-[15px]"
                >
                  Log in — Mastermind
                </Link>
                <a
                  href={ANSYS_LMS_LOGIN_URL}
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring btn-press text-center rounded-[9px] text-white font-medium px-8 py-4 text-[15px]"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.22)" }}
                >
                  Log in — Ansys Simulation Mastery
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
