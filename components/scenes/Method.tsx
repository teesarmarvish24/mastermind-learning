"use client";

import { useEffect, useRef, useState } from "react";

const FIRST = [0.82, 0.46, 0.9, 0.34, 0.74, 0.58], TARGET = 0.72;
const STEPS = [
  ["Try the real thing", "We start with a real exam question, a real customer order or a real machine part. Theory waits."],
  ["Find what falls short", "Now the weak spots are easy to see: the topic you can’t recall, the order that got lost, the part that bends too far."],
  ["Fix it and measure again", "We work on those spots only, then run the same test again. You see the change for yourself."],
];

/** One chart that changes as its three steps scroll past: try, find the gap, fix it. */
export default function Method() {
  const [step, setStep] = useState(2);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.step))), { rootMargin: "-50% 0px -49% 0px" });
    list.current!.querySelectorAll("li").forEach((li) => seen.observe(li));
    return () => seen.disconnect();
  }, []);
  return (
    <div className="grid lg:grid-cols-2 gap-x-20">
      <div className="sticky top-16 lg:top-28 self-start z-10 bg-navy-50 py-4 lg:py-0 -mx-5 px-5 sm:mx-0 sm:px-0">
        <svg viewBox="0 0 520 360" role="img" aria-label="Six results against a target line. Three fall short, are marked, and then reach the target." className="w-full max-h-[38svh] lg:max-h-none">
          <path d="M10 320H510" stroke="#9CBADA" strokeWidth="2" />
          {FIRST.map((value, i) => {
            const weak = value < TARGET, now = weak && step === 2 ? 0.8 + (i % 3) * 0.05 : value, x = 24 + i * 82;
            return (
              <g key={i}>
                <rect x={x} y="40" width="58" height="280" rx="6" className="bar" style={{ transform: `scaleY(${now})`, transitionDelay: `${i * 60}ms`, fill: weak && step > 0 ? "#9F5116" : "#16304E" }} />
                {weak && <g className="transition-opacity duration-300" style={{ opacity: step === 1 ? 1 : 0 }}><rect x={x + 2} y={320 - 280 * TARGET} width="54" height={280 * (TARGET - value) - 6} fill="#F6E6D6" stroke="#9F5116" strokeWidth="2" strokeDasharray="6 5" /></g>}
              </g>
            );
          })}
          <path d={`M10 ${320 - 280 * TARGET}H510`} stroke="#040A14" strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" />
          <text x="510" y="24" textAnchor="end" fontSize="20" fontWeight="600" fill="#16304E">{["First try", "What falls short", "After the fix"][step]}</text>
        </svg>
      </div>
      <ol ref={list}>
        {STEPS.map(([name, text], i) => (
          <li key={name} data-step={i} className="min-h-[44svh] lg:min-h-[52svh] flex flex-col justify-center">
            <p className="font-display font-bold text-accent text-lg">Step {i + 1}</p>
            <h3 className="title-big mt-1">{name}</h3>
            <p className="text-navy-700 text-lg mt-4 max-w-[46ch]">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
