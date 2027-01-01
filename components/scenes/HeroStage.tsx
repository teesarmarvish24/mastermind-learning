"use client";

import { useEffect, useRef, useState } from "react";
import Magnetic from "@/components/motion/Magnetic";
import { stressColour } from "@/lib/mechanics";

const COUNT = 3400, INK = [22, 48, 78], BLUE = [63, 111, 163], WARM = [190, 98, 28];
type Dot = number[]; // x, y, z, red, green, blue

/** A steady stand-in for Math.random, so the picture is the same on every visit. */
function dice(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}
function mess(): Dot[] {
  const r = dice(7);
  return Array.from({ length: COUNT }, () => [(r() - 0.5) * 3, (r() - 0.5) * 2.2, (r() - 0.5) * 2, ...BLUE]);
}
function book(): Dot[] {
  const r = dice(11), dots: Dot[] = [];
  const page = (side: number, u: number, z: number, lift = 0) => [side * (0.03 + u * 1.15), -0.35 + 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.07)) * (1 - u * 0.35) + lift, z];
  while (dots.length < COUNT) {
    const side = r() < 0.5 ? -1 : 1, pick = r();
    if (pick < 0.62) {
      const row = Math.floor(r() * 9), end = row === 8 ? 0.55 : 0.88, u = 0.14 + r() * (end - 0.14);
      dots.push([...page(side, u, -0.62 + row * 0.155), ...(side === 1 && (row === 2 || row === 5) ? WARM : BLUE)]);
    } else if (pick < 0.84) dots.push([...page(side, r(), r() < 0.5 ? -0.82 : 0.82), ...INK]);
    else if (pick < 0.93) dots.push([...page(side, 1, (r() - 0.5) * 1.64), ...INK]);
    else dots.push([...page(side, r(), 0.82, -0.05 - r() * 0.07), ...INK]);
  }
  return dots;
}
function bars(): Dot[] {
  const r = dice(23), dots: Dot[] = [], tall = [0.35, 0.58, 0.85, 1.18, 1.6];
  while (dots.length < COUNT) {
    if (r() < 0.13) {
      const t = r(), head = r() < 0.3, x = -1.15 + t * 2.1, y = -0.2 + 1.35 * t ** 1.7;
      if (!head) { dots.push([x, y, 0, ...INK]); continue; }
      const k = r() * 0.24, up = r() < 0.5;
      dots.push([0.95 - (up ? k * 0.35 : k), 1.15 - (up ? k : k * 0.25), 0, ...INK]);
      continue;
    }
    const i = Math.min(4, Math.floor(Math.sqrt(r()) * 5)), h = tall[i], face = Math.floor(r() * 5), a = r() - 0.5, b = r();
    const snap = r() < 0.45 ? Math.sign(a) * 0.5 : a, w = 0.32;
    const at = face === 4 ? [a * w, h, (b - 0.5) * w] : face % 2 ? [snap * w, b * h, (face === 1 ? 0.5 : -0.5) * w] : [(face ? 0.5 : -0.5) * w, b * h, snap * w];
    dots.push([-0.95 + i * 0.47 + at[0], -0.85 + at[1], at[2], ...(i === 4 ? WARM : i % 2 ? INK : BLUE)]);
  }
  return dots;
}
function bridge(): Dot[] {
  const r = dice(31), dots: Dot[] = [], half = 1.35, top = 0.42, low = -0.14, deep = 0.3, panel = half / 3;
  while (dots.length < COUNT) {
    const pick = r(), t = r(), z = r() < 0.5 ? -deep : deep, j = (r() - 0.5) * 0.035;
    let x = 0, y = 0, at = z, stress = 0;
    if (pick < 0.2) { x = (t * 2 - 1) * (half - panel); y = top; stress = 1 - (x / half) ** 2; }
    else if (pick < 0.42) { x = (t * 2 - 1) * half; y = low; stress = 0.95 * (1 - (x / half) ** 2); }
    else if (pick < 0.54) { x = (Math.floor(r() * 5) - 2) * panel; y = low + t * (top - low); stress = 0.25; }
    else if (pick < 0.78) { const k = Math.floor(r() * 6), s = k < 3 ? 1 : 0; x = -half + (k + t) * panel; y = low + (s ? t : 1 - t) * (top - low); stress = Math.abs(k - 2.5) / 3; }
    else if (pick < 0.92) { x = (Math.floor(r() * 13) / 6 - 1) * half; y = low; at = (t * 2 - 1) * deep; stress = 0.3; }
    else { const end = r() < 0.5 ? -1 : 1; x = end * half + (r() - 0.5) * 0.14; y = low - t * 0.62; stress = -1; }
    if (stress >= 0) y -= 0.2 * (1 - (x / half) ** 2);
    dots.push([x, y + j, at + j, ...(stress < 0 ? INK : stress > 0.62 ? stressColour(0.78 + (stress - 0.62) * 0.5) : stress > 0.4 ? [205, 150, 95] : stressColour(stress * 0.5))]);
  }
  return dots;
}
const TILT = [0.72, 0.24, 0.26];

const PRACTICES = [
  ["Learning", "We teach students how to learn, and tutor them through the year.", "#learning"],
  ["ScaleUp", "We build systems that bring a business more customers and keep orders in order.", "#scaleup"],
  ["Simulation Mastery", "We train engineers to test designs on a computer and trust the answer.", "#simulation"],
];

/** The homepage opening: scattered dots gather into a book, a growing business and a loaded bridge. */
export default function HeroStage() {
  const canvas = useRef<HTMLCanvasElement>(null), go = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0), [auto, setAuto] = useState(true);

  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shapes = [book(), bars(), bridge()], noise = mess(), r = dice(5), wait = noise.map(() => r() * 0.45);
    let from = noise, to = shapes[0], now = noise.map((d) => [...d]), began = performance.now() + 250, tiltFrom = TILT[0], tiltTo = TILT[0], frame = 0, seen = true, w = 0, h = 0;
    const draw = (time: number) => {
      const t = still ? 9 : Math.max(0, (time - began) / 1300), sway = still ? 0.45 : 0.45 + Math.sin(time / 2600) * 0.28;
      const mix = Math.min(1, t), tilt = tiltFrom + (tiltTo - tiltFrom) * mix * mix * (3 - 2 * mix);
      const cs = Math.cos(sway), sn = Math.sin(sway), ct = Math.cos(tilt), st = Math.sin(tilt), size = Math.min(w / 2.85, h / 2.45), dot = Math.max(1.5, size / 78);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < COUNT; i++) {
        const a = from[i], b = to[i], n = now[i], k = Math.min(1, Math.max(0, t - wait[i])), p = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, loose = from === noise ? 0 : Math.sin(Math.PI * p) * 0.22;
        for (let c = 0; c < 6; c++) n[c] = a[c] + (b[c] - a[c]) * p + (c < 3 ? noise[i][c] * loose : 0);
        const x = n[0] * cs + n[2] * sn, z = n[2] * cs - n[0] * sn, y = n[1] * ct - z * st, depth = z * ct + n[1] * st, near = 1 / (1 - depth * 0.16), s = dot * near;
        ctx.globalAlpha = Math.min(1, 0.85 + depth * 0.25);
        ctx.fillStyle = `rgb(${n[3] | 0},${n[4] | 0},${n[5] | 0})`;
        ctx.fillRect(w / 2 + x * size * near, h * 0.53 - y * size * near, s, s);
      }
    };
    const loop = (time: number) => { draw(time); frame = requestAnimationFrame(loop); };
    const play = () => { cancelAnimationFrame(frame); if (still) draw(0); else if (seen) frame = requestAnimationFrame(loop); };
    go.current = (i) => {
      if (to === shapes[i]) return;
      from = now.map((d) => [...d]); to = shapes[i]; now = from.map((d) => [...d]);
      tiltFrom = tiltTo; tiltTo = TILT[i]; began = performance.now();
      if (still) draw(0);
    };
    const fit = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth; h = el.clientHeight; el.width = w * dpr; el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
    fit.observe(el); watch.observe(el);
    return () => { fit.disconnect(); watch.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => go.current(active), [active]);
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % 3), 5200);
    return () => clearInterval(timer);
  }, [auto]);
  const choose = (i: number) => { setAuto(false); setActive(i); };

  return (
    <div className="wrap grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-x-12 items-center pt-10 pb-14 lg:pt-12 lg:pb-16 lg:min-h-[calc(100svh-4rem)]">
      <div className="enter">
        <h1 className="title-hero">Hard work needs a system.</h1>
        <p className="lead mt-5 max-w-[34rem]">Mastermind Solutions helps students remember what they study, businesses handle more customers, and engineers trust their simulations.</p>
        <div className="mt-8"><Magnetic><a href="#enquire" className="btn focus-ring">Tell us what you need</a></Magnetic></div>
      </div>
      <div className="relative lg:row-span-2 mt-4 lg:mt-0">
        <canvas ref={canvas} role="img" aria-label="Scattered dots gather into an open book, then a rising bar chart, then a bridge carrying a load" className="block w-full h-[280px] sm:h-[400px] lg:h-[min(70svh,600px)]" />
        <button type="button" onClick={() => setAuto(!auto)} className="focus-ring motion-reduce:hidden absolute right-0 bottom-0 min-h-11 px-3 text-sm font-semibold text-navy-600 hover:text-navy-950">{auto ? "Pause" : "Play"}</button>
      </div>
      <ul className="lg:self-start border-t border-navy-200 mt-6 lg:mt-9">
        {PRACTICES.map(([name, text, href], i) => (
          <li key={name} className="relative border-b border-navy-200">
            <span aria-hidden="true" className={`absolute left-0 -bottom-px h-0.5 w-full origin-left bg-accent transition-transform duration-300 ${active === i ? "scale-x-100" : "scale-x-0"}`} />
            <a href={href} onPointerEnter={(e) => e.pointerType === "mouse" && choose(i)} onFocus={() => choose(i)} className="focus-ring grid sm:grid-cols-[11rem_1fr] gap-x-4 py-3.5">
              <span className={`font-display font-bold transition-colors duration-200 ${active === i ? "text-accent" : ""}`}>{name}</span><span className="text-navy-700 text-[0.95rem] leading-snug">{text}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
