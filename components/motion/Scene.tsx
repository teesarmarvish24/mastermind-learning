"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A moving picture that plays once each time it scrolls into view, and again when pointed at.
 * The markup inside is the finished picture, so nothing is ever missing if this script does not run.
 */
export default function Scene({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    let frame = 0;
    const rewind = () => {
      delete el.dataset.play;
      frame = requestAnimationFrame(() => { void el.offsetWidth; el.dataset.play = "wait"; });
    };
    rewind();
    const seen = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.4) { cancelAnimationFrame(frame); el.dataset.play = "go"; }
      else if (!e.isIntersecting && el.dataset.play === "go") rewind();
    }, { threshold: [0, 0.4] });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  function again() {
    const el = box.current!;
    if (el.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return;
    delete el.dataset.play;
    void el.offsetWidth;
    el.dataset.play = "go";
  }
  return <div ref={box} role="img" aria-label={label} onPointerEnter={(e) => e.pointerType === "mouse" && again()} className={`scene ${className}`}><div aria-hidden="true" className="h-full">{children}</div></div>;
}
