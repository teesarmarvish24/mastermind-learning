"use client";

import { useState } from "react";

// Ebbinghaus, "Über das Gedächtnis" (1885): effort saved when relearning after each gap, in percent.
const GAPS: [string, number][] = [["Just learned", 100], ["20 minutes", 58], ["1 hour", 44], ["9 hours", 36], ["1 day", 34], ["2 days", 28], ["6 days", 25], ["31 days", 21]];
const WORDS = "Bending stress grows with distance from the middle of the beam, so the top and bottom carry the most. That is why steel beams are shaped like an I: the metal is placed where it does the most work, and very little is wasted near the centre, where there is almost nothing to resist.".split(" ");
// A fixed shuffle, so the same words go in the same order every time.
const ORDER = WORDS.map((_, i) => ((i * 37 + 11) % 53) / 53);

/** A page of notes that fades as you move forward in time. */
export default function Forgetting() {
  const [at, setAt] = useState(3);
  const [gap, kept] = GAPS[at];
  return (
    <div>
      <p className="font-display text-[clamp(1.35rem,1rem+1.5vw,2.1rem)] leading-[1.35] font-semibold tracking-tight">
        {WORDS.map((word, i) => <span key={i} className="transition-opacity duration-300" style={{ opacity: ORDER[i] < kept / 100 ? 1 : 0.1 }}>{word} </span>)}
      </p>
      <div className="grid md:grid-cols-[1fr_auto] gap-6 md:gap-14 items-end mt-10">
        <div>
          <label htmlFor="gap" className="font-semibold text-lg">Time since you studied it: <span className="text-bronze-light">{gap}</span></label>
          <input id="gap" type="range" min={0} max={GAPS.length - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`${gap}, ${kept} percent`} className="live-range w-full mt-3" />
        </div>
        <p className="font-display font-bold text-7xl leading-none tabular-nums text-bronze-light">{kept}%</p>
      </div>
      <p className="text-navy-300 text-sm leading-relaxed mt-6 max-w-2xl">Hermann Ebbinghaus measured this on himself in 1885. The figure is the effort he saved when relearning a list of nonsense syllables. Your own numbers will differ.</p>
    </div>
  );
}
