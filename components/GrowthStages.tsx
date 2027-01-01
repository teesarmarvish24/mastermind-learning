"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { GROWTH, STAGES } from "@/lib/growth";

/** The five stages as a staircase. Choose a step to see what has to be true before the next one. */
export default function GrowthStages() {
  const [at, setAt] = useState(0), stage = GROWTH[STAGES[at]];
  return (
    <div id="stages" className="scroll-mt-20">
      <div role="group" aria-label="The five growth stages" className="grid grid-cols-5 items-end gap-1 sm:gap-2">
        {STAGES.map((s, i) => (
          <button key={s} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={`stair focus-ring flex flex-col justify-between text-left px-2 sm:px-5 py-3 sm:py-4 transition-colors duration-200 ${i === at ? "bg-flame text-navy-950" : i < at ? "bg-navy-600 hover:bg-navy-500" : "bg-navy-800 hover:bg-navy-700"}`} style={{ "--step": i } as React.CSSProperties}>
            <span className="font-display text-2xl sm:text-4xl leading-none">{i + 1}</span><span className="font-semibold text-[0.72rem] min-[400px]:text-[0.8rem] sm:text-xl leading-tight">{GROWTH[s].name}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="bg-white text-navy-950 p-6 sm:p-10 min-h-[22rem] lg:min-h-[16rem]">
        <div key={at} className="answer grid lg:grid-cols-[5fr_7fr] gap-x-14 gap-y-6"><div><h2 className="title-mid">{stage.name}</h2><p className="text-xl mt-2">{stage.text}</p></div><div><h3 className="font-semibold text-navy-700">You move on when you can</h3><ul className="mt-2 divide-y divide-navy-200">{stage.checklist.map((c) => <li key={c} className="py-2.5 flex gap-3 text-lg"><Check aria-hidden="true" size={20} className="shrink-0 mt-1 text-accent" />{c}</li>)}</ul></div></div>
      </div>
    </div>
  );
}
