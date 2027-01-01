"use client";

import { MoveVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pull, TRUSS } from "@/lib/truss";
import Stage from "./stage/Stage";
import { Lab } from "./stage/lab";

const MOST = 65;
/** The loaded beam from the logo. Pull the arrow, or use the slider, and the sums behind it are shown. */
export default function TrussLab() {
  const [lab] = useState(() => new Lab());
  const [force, setForce] = useState(30), [at, setAt] = useState(6), [touched, setTouched] = useState(false);
  const grip = useRef<HTMLButtonElement>(null), start = useRef({ x: 0, y: 0, force: 0, at: 0 });
  const change = (f: number, a: number) => {
    const force = Math.round(Math.min(MOST, Math.max(0, f))), at = Math.round(Math.min(6, Math.max(1, a)) * 10) / 10;
    lab.ask({ force, at, touched: true }); setForce(force); setAt(at); setTouched(true);
  };
  useEffect(() => {
    lab.ask({ show: (x, y) => { const g = grip.current; if (g) { g.style.left = `${x * 100}%`; g.style.top = `${y * 100}%`; g.style.visibility = "visible"; } } });
    return () => lab.ask({ show: undefined });
  }, [lab]);
  const answer = pull(force * 1000, at), stress = Math.max(...answer.stress.map(Math.abs)) / 1e6, drop = -answer.moves[13].y * 1000, limit = TRUSS.yield / 1e6;
  return (
    <div id="truss" className="scroll-mt-20 grid lg:grid-cols-[minmax(0,1fr)_19rem] border border-navy-600 bg-navy-950 mt-9">
      <div className="relative min-w-0">
        <Stage name="truss" lab={lab} className="h-[19rem] sm:h-[26rem] lg:h-[29rem]" />
        <button ref={grip} type="button" aria-label="Pull the load" style={{ visibility: "hidden" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, y: e.clientY, force, at }; lab.ask({ held: true }); change(force, at); }}
          onPointerMove={(e) => { if (lab.held) change(start.current.force + (e.clientY - start.current.y) / 3, start.current.at + (e.clientX - start.current.x) / 85); }}
          onPointerUp={() => lab.ask({ held: false })} onPointerCancel={() => lab.ask({ held: false })}
          onKeyDown={(e) => { const d = { ArrowDown: [3, 0], ArrowUp: [-3, 0], ArrowLeft: [0, -0.5], ArrowRight: [0, 0.5] }[e.key]; if (d) { e.preventDefault(); change(force + d[0], at + d[1]); } }}
          className="focus-ring absolute -ml-8 -mt-14 w-16 h-16 rounded-full grid place-items-center bg-flame text-navy-950 touch-none cursor-grab active:cursor-grabbing transition-[scale] duration-150 active:scale-90"><MoveVertical aria-hidden="true" size={28} /></button>
      </div>
      <div className="p-5 sm:p-6 border-t lg:border-t-0 lg:border-l border-navy-600 flex flex-col gap-6">
        <label className="font-semibold">Load on the truss: {force} kN<input type="range" min={0} max={MOST} value={force} onChange={(e) => change(Number(e.target.value), at)} className="focus-ring pull-range" /></label>
        <dl className="flex lg:flex-col gap-x-10 gap-y-5 tabular-nums"><div><dt className="text-navy-200">End drops</dt><dd className="title-mid">{drop.toFixed(1)} mm</dd></div><div><dt className="text-navy-200">Highest stress</dt><dd className="title-mid">{stress.toFixed(0)} MPa</dd></div></dl>
      <p role="status" className={`lg:mt-auto lg:min-h-[7.5rem] ${stress > limit ? "text-flame font-bold" : "text-navy-200"}`}>{stress > limit ? `Over the ${limit} MPa limit of this steel. The truss would bend for good.` : touched ? "Orange bars are stretched and blue bars are squeezed. The bend is drawn 34 times larger than it is." : "Pull the round handle down. This is a 6 m steel truss, worked out as you move it."}</p>
      </div>
    </div>
  );
}
