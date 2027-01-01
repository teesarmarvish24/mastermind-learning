"use client";

import { useEffect, useRef, useState } from "react";
import { flowPast, stressColour } from "@/lib/mechanics";

const COUNT = 520;

/** Air moving past a cylinder. Every streak follows the textbook ideal-flow solution. */
export default function Flow({ className = "", hero }: { className?: string; hero?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, w = 0, h = 0, unit = 1, cx = 0, cy = 0, onScreen = true;
    const dots = Array.from({ length: COUNT }, () => ({ x: 0, y: 0 }));
    const place = (d: { x: number; y: number }, anywhere: boolean) => {
      do {
        d.x = (anywhere ? Math.random() * w : -Math.random() * 30) - cx;
        d.y = Math.random() * h - cy;
        d.x /= unit; d.y /= unit;
      } while (d.x * d.x + d.y * d.y < 1.02);
    };
    const step = (fade: boolean) => {
      if (fade) { ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,0.07)"; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over"; }
      ctx.lineWidth = 1.6;
      for (const d of dots) {
        const [u, v] = flowPast(d.x, d.y), speed = Math.hypot(u, v), x = d.x + u * 0.022, y = d.y + v * 0.022;
        ctx.strokeStyle = `rgb(${stressColour(0.12 + speed * 0.42).join()})`;
        ctx.beginPath();
        ctx.moveTo(cx + d.x * unit, cy + d.y * unit);
        ctx.lineTo(cx + x * unit, cy + y * unit);
        ctx.stroke();
        d.x = x; d.y = y;
        if (cx + x * unit > w + 4 || x * x + y * y < 1) place(d, false);
      }
      ctx.fillStyle = "#16304E";
      ctx.beginPath();
      ctx.arc(cx, cy, unit, 0, Math.PI * 2);
      ctx.fill();
    };
    const loop = () => { step(true); frame = requestAnimationFrame(loop); };
    const play = () => { cancelAnimationFrame(frame); if (onScreen && !paused && !still) frame = requestAnimationFrame(loop); };
    const size = new ResizeObserver(() => {
      const nw = el.clientWidth, nh = el.clientHeight;
      if (nw === w && nh === h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = nw; h = nh;
      el.width = w * dpr; el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      unit = h * 0.21; cx = w * (w > 900 ? 0.74 : 0.5); cy = h * 0.5;
      dots.forEach((d) => place(d, true));
      for (let i = 0; i < 90; i++) step(i % 2 === 0); // never start from an empty picture
    });
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; play(); });
    size.observe(el);
    seen.observe(el);
    return () => { size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); };
  }, [paused]);

  return (
    <div className={`relative ${className}`}>
      <canvas ref={canvas} role="img" aria-label="Streaks of air parting around a cylinder, fastest above and below it" className={`block w-full h-full ${hero ? "lg:[mask-image:linear-gradient(90deg,transparent_38%,#000_62%)]" : ""}`} />
      <button type="button" onClick={() => setPaused(!paused)} className="focus-ring motion-reduce:hidden absolute right-5 bottom-5 bg-navy-950 text-white border border-navy-400 font-semibold text-sm px-4 min-h-11 rounded-md">{paused ? "Play" : "Pause"}</button>
    </div>
  );
}
