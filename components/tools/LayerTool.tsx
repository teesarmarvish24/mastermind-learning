"use client";

import { useState } from "react";
import { firstLayer, FLUIDS } from "@/lib/boundary-layer";
import { figure, NumberField, Results, SelectField } from "./fields";

const CHOICES = { air: FLUIDS.air.name, water: FLUIDS.water.name, oil: FLUIDS.oil.name, other: "Something else" };
const length = (m: number) => (m < 1e-3 ? `${figure(m * 1e6)} µm` : m < 1 ? `${figure(m * 1000)} mm` : `${figure(m)} m`);

export default function LayerTool() {
  const [fluid, setFluid] = useState<keyof typeof CHOICES>("air");
  const [v, set] = useState({ speed: "20", length: "1", yPlus: "1", growth: "1.2", density: "1.225", viscosity: "0.0000179" });
  const change = (k: keyof typeof v) => (x: string) => set({ ...v, [k]: x });
  const liquid = fluid === "other" ? { density: Number(v.density), viscosity: Number(v.viscosity) } : FLUIDS[fluid];
  const r = Number(v.growth) <= 2 ? firstLayer({ speed: Number(v.speed), length: Number(v.length), yPlus: Number(v.yPlus), growth: Number(v.growth), density: liquid.density, viscosity: liquid.viscosity }) : null;
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <form className="panel grid sm:grid-cols-2 gap-5" onSubmit={(e) => e.preventDefault()}>
        <div className="sm:col-span-2"><SelectField label="Fluid" value={fluid} onChange={setFluid} options={CHOICES} /></div>
        {fluid === "other" && <><NumberField label="Density" unit="kg/m³" value={v.density} onChange={change("density")} /><NumberField label="Viscosity" unit="Pa·s" value={v.viscosity} onChange={change("viscosity")} /></>}
        <NumberField label="Flow speed" unit="m/s" value={v.speed} onChange={change("speed")} /><NumberField label="Length along the flow" unit="m" value={v.length} onChange={change("length")} />
        <NumberField label="Target y+" value={v.yPlus} onChange={change("yPlus")} /><NumberField label="Growth rate" value={v.growth} min={1.01} max={2} onChange={change("growth")} />
      </form>
      <section className="panel" aria-live="polite">
        <h2 className="title-mid mb-5">{r ? `First layer: ${length(r.height)}` : "First layer"}</h2>
        {!r ? <p className="text-lg">Every number must be above zero, and the growth rate between 1.01 and 2.</p> : <>
          <Results items={[
            ["Height of the first cell", length(r.height), "For solvers that store values at the centre of each cell, such as Fluent."],
            ["Distance from the wall to its centre", length(r.centre)],
            ["Reynolds number", figure(r.reynolds)],
            ["Boundary layer thickness", length(r.thickness)],
            ["Layers needed to cover it", r.layers],
            ["Friction speed", `${figure(r.frictionSpeed)} m/s`],
          ]} />
          {!r.turbulent && <p className="mt-4 border-l-4 border-accent pl-4">The flow is probably still smooth (laminar) at this Reynolds number. These formulas are for turbulent flow, so treat the result as a rough guide.</p>}
        </>}
      </section>
    </div>
  );
}
