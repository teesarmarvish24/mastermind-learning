"use client";

import { useState } from "react";
import { meshCheck } from "@/lib/mesh-check";
import { figure, NumberField, Results, SelectField } from "./fields";

const NAMES = ["Fine", "Medium", "Coarse"];
const share = (v: number) => `${Number((v * 100).toPrecision(3))}%`;
export default function MeshTool() {
  const [cells, setCells] = useState(["18000", "8000", "4500"]), [values, setValues] = useState(["6.063", "5.972", "5.863"]), [space, setSpace] = useState<"2" | "3">("2");
  const swap = (list: string[], i: number, v: string) => list.map((x, n) => (n === i ? v : x)), full = [...cells, ...values].every((v) => v !== "");
  const n = cells.map(Number), r = full ? meshCheck(n, values.map(Number), space === "2" ? 2 : 3) : null, ordered = n[0] > n[1] && n[1] > n[2];
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <form className="panel space-y-5" onSubmit={(e) => e.preventDefault()}>
        <SelectField label="Model" value={space} onChange={setSpace} options={{ 2: "2D", 3: "3D" }} />
        {NAMES.map((name, i) => <fieldset key={name} className="grid grid-cols-2 gap-4"><legend className="title-small pb-2">{name} mesh</legend><NumberField label="Cells" value={cells[i]} onChange={(v) => setCells(swap(cells, i, v))} /><NumberField label="Result" min={-1e15} value={values[i]} onChange={(v) => setValues(swap(values, i, v))} /></fieldset>)}
        <p className="text-navy-700">The result is one number you care about, such as the highest stress or the drag. Use the same unit three times.</p>
      </form>
      <section className="panel" aria-live="polite">
        {!r ? <><h2 className="title-mid">No answer yet</h2><p className="text-lg mt-3">{!full ? "Fill in all six boxes." : !ordered ? "The fine mesh needs the most cells and the coarse mesh the fewest." : "These three results don’t settle towards a value. Refine the mesh and try again."}</p></> : <>
          <h2 className="title-big">± {share(r.gci)}</h2><p className="text-lg mt-2 mb-6">{r.gci <= 0.02 ? "The fine mesh is close. Refining more would change little." : r.gci <= 0.05 ? "Good enough for most work. Say this number when you report the result." : "The mesh still decides the answer. Refine it and run again."}</p>
          <Results items={[
            ["Uncertainty of the fine mesh", share(r.gci), "The grid convergence index, with a safety factor of 1.25."],
            ["Value with an endless mesh", figure(r.limit), "An estimate from how the three results change."],
            ["Order of accuracy", figure(r.order), "Near 2 for most second-order solvers."],
            ["Refinement", `${figure(r.r21)} and ${figure(r.r32)}`, r.closeRatios ? "Below 1.3. The meshes are too alike to trust this fully." : "Both are 1.3 or more, which is what the method asks for."],
            ...(r.swings ? [["Direction", "Swings", "The result goes up and then down between meshes, so treat this with care."] as [string, string, string]] : []),
          ]} /></>}
      </section>
    </div>
  );
}
