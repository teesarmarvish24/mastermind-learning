"use client";

import { useEffect, useRef, useState } from "react";
import { holeStress, stressColour } from "@/lib/mechanics";

const SPAN = 3.1; // how many hole radii fit in half the height

/** The stress around a hole in a pulled plate. Point anywhere to read it. */
export default function Plate({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [probe, setProbe] = useState({ left: 50, top: 50 - 50 / SPAN, value: 3 });

  useEffect(() => {
    const el = canvas.current!;
    const paint = () => {
      const w = Math.round(el.clientWidth / 1.5), h = Math.round(el.clientHeight / 1.5), ctx = el.getContext("2d");
      if (!ctx || !w || !h) return;
      el.width = w;
      el.height = h;
      const image = ctx.createImageData(w, h), unit = h / 2 / SPAN;
      for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
        const x = (i - w / 2) / unit, y = (j - h / 2) / unit;
        if (x * x + y * y < 1) continue;
        const [r, g, b] = stressColour(Math.floor((holeStress(x, y) / 3) * 14) / 13); // 14 bands, as analysis software shows it
        image.data[k] = r; image.data[k + 1] = g; image.data[k + 2] = b; image.data[k + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    };
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={className}>
      <div
        className="relative cursor-crosshair overflow-hidden"
        onPointerMove={(e) => read(e)}
        onPointerDown={(e) => read(e)}
      >
        <canvas ref={canvas} role="img" aria-label="Stress map of a plate with a round hole. Stress is highest, three times the pull, at the top and bottom of the hole." className="block w-full h-[320px] sm:h-[440px]" />
        <div aria-hidden="true" className="absolute pointer-events-none" style={{ left: `${probe.left}%`, top: `${probe.top}%` }}>
          <span className="absolute -left-2 -top-2 w-4 h-4 rounded-full border-2 border-white bg-navy-950" />
          <span className={`absolute -top-5 whitespace-nowrap bg-navy-950 text-white font-semibold tabular-nums px-3 py-1.5 ${probe.left > 70 ? "right-4" : "left-4"}`}>
            {probe.value ? `${probe.value.toFixed(2)} × the pull` : "Hole: no material"}
          </span>
        </div>
      </div>
      <figcaption className="text-sm mt-3">A plate pulled from both sides. Move across it to read the stress. A small hole triples it.</figcaption>
    </figure>
  );

  function read(e: React.PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect(), px = e.clientX - box.left, py = e.clientY - box.top, unit = box.height / 2 / SPAN;
    setProbe({ left: (px / box.width) * 100, top: (py / box.height) * 100, value: holeStress((px - box.width / 2) / unit, (py - box.height / 2) / unit) });
  }
}
