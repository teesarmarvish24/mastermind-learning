"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Numbered steps told while scrolling: the line beside them fills and each number lights up as it is reached. Without scripts it is a plain list. */
export default function Story({ steps }: { steps: [string, string][] }) {
  const box = useRef<HTMLOListElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-line]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: box.current, start: "top 70%", end: "bottom 65%", scrub: 0.4 } });
      gsap.utils.toArray<HTMLElement>("[data-lit]").forEach((dot) => gsap.from(dot, { scale: 0, duration: 0.28, ease: "back.out(2)", scrollTrigger: { trigger: dot, start: "top 68%", toggleActions: "play none none reverse" } }));
    });
  }, { scope: box });
  return (
    <ol ref={box} className="relative">
      <li aria-hidden="true" className="absolute left-[23px] top-4 bottom-16 w-0.5 bg-navy-200"><span data-line className="block h-full origin-top bg-accent" /></li>
      {steps.map(([name, text], i) => (
        <li key={name} className="relative grid grid-cols-[48px_1fr] gap-5 sm:gap-7 pb-11 last:pb-0">
          <span className="relative grid place-items-center w-12 h-12 rounded-full bg-white border-2 border-navy-200 font-display font-bold text-lg">{i + 1}<span data-lit aria-hidden="true" className="absolute -inset-0.5 grid place-items-center rounded-full bg-accent text-white">{i + 1}</span></span>
          <div><h3 className="title-small">{name}</h3><p className="text-navy-700 mt-1.5 max-w-[58ch]">{text}</p></div>
        </li>
      ))}
    </ol>
  );
}
