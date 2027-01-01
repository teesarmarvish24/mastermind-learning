"use client";

import { useEffect, useRef, useState } from "react";
import { holeStress, stressColour } from "@/lib/mechanics";

const LEVELS = [3, 5, 8, 12, 20, 34], WIDE = 4, HIGH = 3; // squares per hole radius; quarter of the plate, in hole radii
/** The highest stress the squares at this level can see, reading each at its middle. */
const peakAt = (n: number) => { let top = 0; for (let j = 0; j < HIGH * n; j++) for (let i = 0; i < WIDE * n; i++) top = Math.max(top, holeStress((i + 0.5) / n, (j + 0.5) / n)); return top; };
const PEAKS = LEVELS.map(peakAt);

/** The same plate cut into smaller and smaller squares. The answer creeps towards the true one. */
export default function Mesh() {
  const canvas = useRef<HTMLCanvasElement>(null), [level, setLevel] = useState(0), touched = useRef(false);
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const paint = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight, n = LEVELS[level], cell = Math.min(w / WIDE, h / HIGH) / n;
      el.width = w * dpr; el.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = cell > 9 ? 1.2 : cell > 5 ? 0.6 : 0;
      for (let j = 0; j < HIGH * n; j++) for (let i = 0; i < WIDE * n; i++) {
        const s = holeStress((i + 0.5) / n, (j + 0.5) / n);
        if (!s) continue;
        ctx.fillStyle = `rgb(${stressColour(s / 3).join()})`;
        ctx.fillRect(i * cell, h - (j + 1) * cell, cell - gap + (gap ? 0 : 0.5), cell - gap + (gap ? 0 : 0.5));
      }
    };
    const fit = new ResizeObserver(paint);
    fit.observe(el);
    return () => fit.disconnect();
  }, [level]);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || touched.current) return;
      seen.disconnect();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(() => { if (touched.current) clearInterval(timer); else setLevel((l) => { if (l >= 4) { clearInterval(timer); return l; } return l + 1; }); }, 750);
    }, { threshold: 0.5 });
    seen.observe(canvas.current!);
    return () => { seen.disconnect(); clearInterval(timer); };
  }, []);
  const error = Math.round((1 - PEAKS[level] / 3) * 100);
  return (
    <div>
      <canvas ref={canvas} role="img" aria-label="A quarter of a plate with a hole, coloured by stress and cut into squares" className="block w-full aspect-[4/3]" />
      <label htmlFor="mesh" className="block font-semibold mt-5">Make the squares smaller</label>
      <input id="mesh" type="range" min={0} max={LEVELS.length - 1} value={level} onChange={(e) => { touched.current = true; setLevel(Number(e.target.value)); }} className="live-range w-full" aria-valuetext={`${error} percent below the true answer`} />
      <p className="text-navy-700 tabular-nums">Computer’s answer: <strong className="text-navy-950">{PEAKS[level].toFixed(2)}</strong>. True answer: <strong className="text-navy-950">3.00</strong>. {error ? <span className="text-accent font-semibold">{error}% too low.</span> : null}</p>
    </div>
  );
}
