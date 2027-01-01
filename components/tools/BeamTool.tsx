"use client";

import { useState } from "react";
import { LOADS, MATERIALS, solve, SUPPORTS, type Load, type Section, type Support } from "@/lib/beam";
import { figure, NumberField, Results, SelectField } from "./fields";

const SHAPES = { rectangle: "Solid rectangle", rod: "Solid round bar", tube: "Round tube", ibeam: "I-beam" };
type Shape = keyof typeof SHAPES;
const SIZES: Record<Shape, [key: string, label: string, start: string][]> = {
  rectangle: [["width", "Width", "50"], ["height", "Height", "100"]],
  rod: [["diameter", "Diameter", "60"]],
  tube: [["diameter", "Outside diameter", "60"], ["wall", "Wall thickness", "5"]],
  ibeam: [["width", "Flange width", "100"], ["height", "Height", "200"], ["web", "Web thickness", "5.6"], ["flange", "Flange thickness", "8.5"]],
};
const names = Object.fromEntries(Object.entries(MATERIALS).map(([k, m]) => [k, m.name])) as Record<keyof typeof MATERIALS, string>;
const W = 640, PAD = 40, SPAN = W - 2 * PAD;

function Drawing({ support, load, points, length }: { support: Support; load: Load; points: { x: number; moment: number; drop: number }[]; length: number }) {
  const most = Math.max(...points.map((p) => p.drop)) || 1, peak = points.reduce((a, b) => (Math.abs(b.moment) > Math.abs(a.moment) ? b : a));
  const big = Math.abs(peak.moment) || 1, X = (x: number) => PAD + (x / length) * SPAN;
  const Y = (drop: number) => 80 + (drop / most) * 46;
  const bent = points.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)} ${Y(p.drop).toFixed(1)}`).join("");
  const M = (m: number) => 240 + (m / big) * 50; // sagging is drawn below the line, on the side that is stretched
  const shade = `M${PAD} 240${points.map((p) => `L${X(p.x).toFixed(1)} ${M(p.moment).toFixed(1)}`).join("")}L${W - PAD} 240Z`;
  const arrows = load === "point" ? [support === "cantilever" ? length : length / 2] : Array.from({ length: 9 }, (_, i) => (length * i) / 8);
  const wall = (x: number, side: number) => <path d={`M${x} 52V108${[0, 1, 2, 3, 4].map((i) => `M${x} ${60 + i * 11}l${8 * side} 8`).join("")}`} />;
  const rest = (x: number) => <path d={`M${x} 86l-9 15h18z`} fill="#fff" />;
  return (
    <svg viewBox={`0 0 ${W} 320`} role="img" aria-label={`The bent beam, and a diagram of its bending moment. The largest moment is ${figure(Math.abs(peak.moment))} newton metres.`} className="w-full h-auto">
      <g fill="none" stroke="rgb(var(--navy-800))" strokeWidth="2">
        {support !== "simple" && wall(PAD, -1)}{support === "fixed" && wall(W - PAD, 1)}{support === "simple" && <>{rest(PAD)}{rest(W - PAD)}</>}
        <path d={`M${PAD} 80H${W - PAD}`} stroke="#A9B8DC" strokeDasharray="5 5" />
        <path d={bent} strokeWidth="6" strokeLinejoin="round" />
        {arrows.map((x) => { const p = points.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)), y = Y(p.drop) - 6; return <path key={x} stroke="#B8400F" d={`M${X(x)} ${y - 36}V${y}m-5 -8l5 8l5 -8`} />; })}
        <path d={shade} fill="#E6EBF6" strokeWidth="1.5" /><path d={`M${PAD} 240H${W - PAD}`} />
      </g>
      <g fontSize="15" fill="rgb(var(--navy-900))" fontFamily="inherit"><text x={PAD} y="168">Bending moment</text>
        <text x={Math.min(W - 130, Math.max(PAD + 6, X(peak.x) - 40))} y={peak.moment > 0 ? 310 : 184} fontWeight="700">{figure(Math.abs(peak.moment))} N·m</text></g>
    </svg>
  );
}

export default function BeamTool() {
  const [support, setSupport] = useState<Support>("simple"), [load, setLoad] = useState<Load>("point"), [material, setMaterial] = useState<keyof typeof MATERIALS>("steel"), [shape, setShape] = useState<Shape>("rectangle");
  const [force, setForce] = useState("5"), [length, setLength] = useState("2"), [sizes, setSizes] = useState<Record<string, string>>({});
  const size = (k: string, start: string) => sizes[`${shape}.${k}`] ?? start;
  const section = { shape, ...Object.fromEntries(SIZES[shape].map(([k, , start]) => [k, Number(size(k, start)) / 1000])) } as Section;
  const r = force !== "" && Number(force) > 0 && Number(force) <= 1e6 && Number(length) <= 1000 ? solve({ support, load, force: Number(force) * 1000, length: Number(length), material, section }) : null;
  return (
    <div className="grid lg:grid-cols-[5fr_6fr] gap-8 items-start">
      <form className="panel grid sm:grid-cols-2 gap-5" onSubmit={(e) => e.preventDefault()}>
        <div className="sm:col-span-2"><SelectField label="Supports" value={support} onChange={setSupport} options={SUPPORTS} /></div>
        <SelectField label="Load" value={load} onChange={setLoad} options={LOADS} />
        <NumberField label="Total load" unit="kN" value={force} max={1e6} onChange={setForce} />
        <NumberField label="Length" unit="m" value={length} max={1000} onChange={setLength} />
        <SelectField label="Material" value={material} onChange={setMaterial} options={names} />
        <div className="sm:col-span-2"><SelectField label="Cross-section" value={shape} onChange={setShape} options={SHAPES} /></div>
        {SIZES[shape].map(([k, label, start]) => <NumberField key={k} label={label} unit="mm" value={size(k, start)} onChange={(v) => setSizes({ ...sizes, [`${shape}.${k}`]: v })} />)}
      </form>
      <section className="panel" aria-live="polite">
        {!r ? <p className="text-lg">These sizes can’t make a beam. Check that every number is above zero and that the walls fit inside the section.</p> : <>
          <Drawing support={support} load={load} points={r.points} length={Number(length)} />
          <div className="mt-4"><Results items={[
            ["Largest deflection", `${figure(r.drop * 1000)} mm`, `Length ÷ ${figure(r.span)}`],
            ["Largest bending moment", `${figure(r.moment)} N·m`],
            ["Largest bending stress", `${figure(r.stress / 1e6)} MPa`, `${MATERIALS[material].name} ${material === "timber" ? "breaks" : "yields"} at about ${figure(MATERIALS[material].limit / 1e6)} MPa`],
            ["Safety factor", figure(r.safety), r.safety < 1 ? (material === "timber" ? "It breaks under this load." : "It bends permanently under this load.") : undefined],
            ["Second moment of area", `${figure(r.inertia * 1e8)} cm⁴`],
          ]} /></div>
          {r.slender < 10 && <p className="mt-4 border-l-4 border-accent pl-4">This beam is short for its height. Real deflection will be larger than shown, because shear is left out.</p>}
        </>}
      </section>
    </div>
  );
}
