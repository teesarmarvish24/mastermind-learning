"use client";

import type Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Gliding for a mouse wheel. Phones already glide by themselves, so they never load it. */
export default function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (!gone) lenis.current = new Lenis({ autoRaf: true, lerp: 0.11, allowNestedScroll: true, stopInertiaOnNavigate: true, anchors: { offset: -80 } });
    });
    return () => { gone = true; lenis.current?.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => { lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true }); }, [path]);
  return null;
}
