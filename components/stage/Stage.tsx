"use client";

import { useEffect, useRef, useState } from "react";
import type { ActName } from "./run";
import type { Lab } from "./lab";

/** A 3D object from one of the logos. A still picture stands in until it is ready, and stays if it can’t run. */
export default function Stage({ name, lab, className = "" }: { name: ActName; lab?: Lab; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = box.current!;
    let stop: (() => void) | undefined, gone = false;
    const start = () => {
      if (gone || !el.clientWidth) return;
      import("./run").then(({ run }) => run(el, name, matchMedia("(prefers-reduced-motion: reduce)").matches, lab))
        .then((end) => { if (gone) end(); else { stop = end; setReady(true); } }, () => { /* no 3D on this device: the still picture stays */ });
    };
    // Only when it is near the screen and the page itself has finished loading
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
    }, { rootMargin: "200px" });
    near.observe(el);
    return () => { gone = true; near.disconnect(); removeEventListener("load", start); stop?.(); };
  }, [name, lab]);
  return (
    <div ref={box} aria-hidden="true" data-ready={ready || undefined} className={`stage ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small ready-made file, the same at every size */}
      <img src={`/stills/${name}.webp`} alt="" width={900} height={900} />
    </div>
  );
}
