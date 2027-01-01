"use client";

import { useEffect, useRef, useState } from "react";
import { BEAM, beamShape, beamStress, MAX_KG, stressColour } from "@/lib/mechanics";

const START_KG = 600, EXAGGERATION = 20, SLICES = 44;
const { height: H, width: B, flange: F, web: W } = BEAM;
// The I-shaped cross-section, as [sideways, up], going round its edge.
const SECTION: [number, number][] = [
  [-B / 2, -H / 2], [B / 2, -H / 2], [B / 2, -H / 2 + F], [W / 2, -H / 2 + F], [W / 2, H / 2 - F], [B / 2, H / 2 - F],
  [B / 2, H / 2], [-B / 2, H / 2], [-B / 2, H / 2 - F], [-W / 2, H / 2 - F], [-W / 2, -H / 2 + F], [-B / 2, -H / 2 + F],
];
const YAW = 0.62, PITCH = 0.3, cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
type P3 = [number, number, number];

function draw(canvas: HTMLCanvasElement, kg: number) {
  const ctx = canvas.getContext("2d"), width = canvas.clientWidth, height = canvas.clientHeight;
  if (!ctx || !width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const scale = Math.min(width * 0.84, height * 1.05), originX = width * 0.93, originY = height * 0.3;
  // x runs out from the wall (to the left on screen), y is up, z is sideways.
  const project = ([x, y, z]: P3): P3 => {
    const across = -x * cy + z * sy, away = x * sy * -1 - z * cy, up = y * cp + away * sp, depth = away * cp - y * sp;
    const near = 1 / (1 + depth * 0.22);
    return [originX + across * scale * near, originY - up * scale * near, depth];
  };
  const point = (x: number, [z, y]: [number, number]): P3 => {
    const { drop, slope } = beamShape(kg, x);
    return [x + slope * EXAGGERATION * y, y - drop * EXAGGERATION, z];
  };
  const path = (points: P3[]) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };

  // The wall the beam is fixed to.
  const wall = ([[0, 0.24, -0.2], [0, 0.24, 0.2], [0, -0.26, 0.2], [0, -0.26, -0.2]] as P3[]).map(project);
  path(wall);
  ctx.fillStyle = "#1E3F66";
  ctx.fill();
  const edge = ([[0, 0.24, -0.2], [0, -0.26, -0.2], [-0.09, -0.26, -0.2], [-0.09, 0.24, -0.2]] as P3[]).map(project);
  path(edge);
  ctx.fillStyle = "#0F1F35";
  ctx.fill();

  const faces: { points: P3[]; depth: number; fill: string }[] = [];
  const peak = 235e6;
  for (let i = 0; i < SLICES; i++) {
    const x0 = i / SLICES, x1 = (i + 1) / SLICES, xm = (x0 + x1) / 2;
    for (let j = 0; j < SECTION.length; j++) {
      const a = SECTION[j], b = SECTION[(j + 1) % SECTION.length];
      const points = [point(x0, a), point(x1, a), point(x1, b), point(x0, b)].map(project);
      const [p, q, , s] = points;
      if ((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) > 0) continue; // faces away from us
      const [r, g, bl] = stressColour(Math.abs(beamStress(kg, xm, (a[1] + b[1]) / 2)) / peak);
      const light = a[1] === b[1] ? (a[1] > 0 ? 1.08 : 0.6) : 0.86;
      faces.push({ points, depth: points.reduce((t, k) => t + k[2], 0), fill: `rgb(${[r, g, bl].map((v) => Math.min(255, v * light) | 0).join()})` });
    }
  }
  faces.sort((a, b) => b.depth - a.depth);
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = "rgba(4,10,20,0.45)"; // the mesh
  for (const face of faces) {
    path(face.points);
    ctx.fillStyle = face.fill;
    ctx.fill();
    ctx.stroke();
  }
  path(SECTION.map((c) => project(point(1, c))));
  ctx.fillStyle = "#9CBADA";
  ctx.fill();

  // The weight hanging from the free end.
  const [hx, hy] = project(point(0.97, [0, -H / 2]));
  const size = scale * (0.055 + 0.085 * Math.cbrt(kg / MAX_KG)), rope = scale * 0.09;
  ctx.strokeStyle = "#E9B27A";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(hx, hy + rope);
  ctx.stroke();
  if (kg > 0) {
    const top = hy + rope, half = size / 2;
    ctx.fillStyle = "#C98742";
    ctx.beginPath();
    ctx.moveTo(hx - half * 0.72, top);
    ctx.lineTo(hx + half * 0.72, top);
    ctx.lineTo(hx + half, top + size);
    ctx.lineTo(hx - half, top + size);
    ctx.fill();
    ctx.fillStyle = "#A96A2C";
    ctx.beginPath();
    ctx.moveTo(hx + half * 0.3, top);
    ctx.lineTo(hx + half * 0.72, top);
    ctx.lineTo(hx + half, top + size);
    ctx.lineTo(hx + half * 0.46, top + size);
    ctx.fill();
  }
}

/** A working beam: move the load and it bends and changes colour by the real formulas. */
export default function Beam({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef({ kg: 0, speed: 0, target: START_KG, frame: 0 });
  const [kg, setKg] = useState(START_KG);

  /** Lets the beam spring to its new load, then stops drawing. */
  function run() {
    const state = shown.current;
    if (state.frame) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      const el = canvas.current;
      if (!el) return;
      state.speed = (state.speed + (state.target - state.kg) * 0.09) * 0.78;
      state.kg = Math.max(0, state.kg + state.speed);
      const done = still || (Math.abs(state.target - state.kg) < 0.5 && Math.abs(state.speed) < 0.5);
      if (done) { state.kg = state.target; state.speed = 0; }
      draw(el, state.kg);
      state.frame = done ? 0 : requestAnimationFrame(step);
    };
    state.frame = requestAnimationFrame(step);
  }

  useEffect(() => {
    const el = canvas.current!, state = shown.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) state.kg = state.target;
    const observer = new ResizeObserver(() => draw(el, state.kg));
    observer.observe(el);
    run();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
    // Runs once: everything it uses lives in refs.
  }, []);

  function load(value: number) {
    const next = Math.round(Math.min(MAX_KG, Math.max(0, value)) / 10) * 10;
    setKg(next);
    shown.current.target = next;
    run();
  }

  const drop = beamShape(kg, 1).drop * 1000, stress = beamStress(kg, 0, H / 2) / 1e6;
  return (
    <figure className={className}>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="block w-full h-[300px] sm:h-[420px] lg:h-[460px] lg:cursor-ns-resize"
        onPointerDown={(e) => { if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (e.pointerType === "mouse" && e.buttons === 1) load(shown.current.target + e.movementY * 3); }}
      />
      <figcaption className="px-5 sm:px-8 lg:px-0 lg:pr-10">
        <label className="block text-white font-semibold" htmlFor="beam-load">Hang a weight on this steel beam</label>
        <input id="beam-load" type="range" min={0} max={MAX_KG} step={10} value={kg} onChange={(e) => load(Number(e.target.value))} aria-valuetext={`${kg} kilograms`} className="live-range w-full my-3" />
        <dl className="grid grid-cols-3 gap-4 text-navy-200 text-sm tabular-nums">
          <div><dt>Weight</dt><dd className="text-white text-xl sm:text-2xl font-semibold">{kg} kg</dd></div>
          <div><dt>Tip drops</dt><dd className="text-white text-xl sm:text-2xl font-semibold">{drop.toFixed(1)} mm</dd></div>
          <div><dt>Peak stress</dt><dd className="text-white text-xl sm:text-2xl font-semibold">{stress.toFixed(0)} MPa</dd></div>
        </dl>
        <p className="text-navy-300 text-sm mt-3">A 1 m IPE 100 beam, worked out live. The bend is drawn 20 times larger than life.</p>
      </figcaption>
    </figure>
  );
}
