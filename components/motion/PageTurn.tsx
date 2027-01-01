"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useTransition } from "react";

/** Addresses that give a file, so there is no page to open. */
const FILES = /^\/(api|auth)\/|^\/tutorials\/class\/|^\/business\/export$/;
const AWAY = (x: number) => `translateX(${x}%) skewX(-22deg)`;

/** The logo’s orange stroke crosses the screen between pages. Links, the address bar and Back work as they always do. */
export default function PageTurn() {
  const router = useRouter(), path = usePathname(), [going, start] = useTransition();
  const sheet = useRef<HTMLDivElement>(null), covered = useRef(false), next = useRef<string | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (!link?.href || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target || link.hasAttribute("download") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const to = new URL(link.href);
      if (to.origin !== location.origin || to.pathname === location.pathname || FILES.test(to.pathname)) return;
      // While the stroke closes, the last link clicked wins. While it opens, a link works in the ordinary way
      if (covered.current && next.current === null) return;
      e.preventDefault();
      next.current = to.pathname + to.search + to.hash;
      router.prefetch(next.current);
      if (covered.current) return;
      covered.current = true;
      const el = sheet.current!;
      el.style.visibility = "visible";
      const shut = el.animate({ transform: [AWAY(-130), AWAY(0)] }, { duration: 300, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
      const go = () => { const href = next.current!; next.current = null; start(() => router.push(href)); };
      shut.finished.then(go, go);
    };
    // Before React hears it, so the link does not open the page a second time
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  useLayoutEffect(() => {
    if (going || !covered.current) return;
    const el = sheet.current!, before = el.getAnimations();
    const open = el.animate({ transform: [AWAY(0), AWAY(130)] }, { duration: 420, easing: "cubic-bezier(.5,0,.2,1)" });
    before.forEach((a) => a.cancel());
    const end = () => { el.style.visibility = ""; covered.current = false; };
    open.finished.then(end, end);
  }, [going, path]);

  return <div ref={sheet} aria-hidden="true" className="turn" />;
}
