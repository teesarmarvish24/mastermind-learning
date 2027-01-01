"use client";

import { useState } from "react";

const CHOICES = ["Read the notes once more", "Close the notes and write down what I remember", "Highlight the important lines"];
const REPLY = [
  "Reading again feels good because the page looks familiar. Familiar is not the same as remembered.",
  "Yes. Pulling an answer out of your head is the practice. The gaps show you exactly what to study next.",
  "Highlighting marks what matters, but it never asks you to recall it. The exam will.",
];

/** A question that has to be answered before the explanation appears. */
export default function TryFirst() {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="exam-paper bg-white text-navy-950 border border-navy-200 px-6 py-8 sm:px-12 sm:py-12">
      <p className="text-navy-700 font-semibold">Answer before you read on.</p>
      <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mt-2 mb-7">Your test is in one hour. What do you do with the last 30 minutes?</h3>
      <div className="space-y-3">
        {CHOICES.map((choice, i) => (
          <button
            key={choice}
            type="button"
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`focus-ring w-full text-left flex items-center gap-4 px-4 py-3.5 border-2 transition-colors duration-150 ${picked === i ? "border-navy-950 bg-navy-950 text-white" : "border-navy-200 hover:border-navy-950"}`}
          >
            <span className={`shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-semibold text-sm ${picked === i ? "border-bronze-light text-bronze-light" : "border-navy-400"}`}>{"ABC"[i]}</span>
            {choice}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-[6rem] sm:min-h-[4.5rem] mt-6 text-lg leading-relaxed">
        {picked === null ? <span className="text-navy-600">The explanation appears after you choose.</span> : <span key={picked} className="answer block">{REPLY[picked]}</span>}
      </p>
    </div>
  );
}
