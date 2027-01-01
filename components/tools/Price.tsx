"use client";

import { useState } from "react";
import { naira, price } from "@/lib/pricing";
import { NumberField, Results } from "./fields";

const FIELDS = [["materials", "Materials for one item", "₦"], ["hours", "Hours to make one", ""], ["hourly", "Pay for one hour of work", "₦"], ["monthly", "Running costs a month", "₦"], ["perMonth", "Items sold a month", ""], ["margin", "Profit, as a share of the price", "%"]] as const;
type Key = (typeof FIELDS)[number][0];
const max = (k: Key) => (k === "margin" ? 95 : 1e9);

export default function Price() {
  const [v, set] = useState<Record<Key, string>>({ materials: "4000", hours: "2", hourly: "800", monthly: "90000", perMonth: "60", margin: "25" });
  const ok = FIELDS.every(([k]) => v[k] !== "" && Number(v[k]) >= 0 && Number(v[k]) <= max(k)), n = (k: Key) => Number(v[k]);
  const r = ok ? price({ materials: n("materials"), hours: n("hours"), hourly: n("hourly"), monthly: n("monthly"), perMonth: n("perMonth"), margin: n("margin") / 100 }) : null;
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <form className="panel grid sm:grid-cols-2 gap-5" onSubmit={(e) => e.preventDefault()}>{FIELDS.map(([k, label, unit]) => <NumberField key={k} label={label} unit={unit} max={max(k)} value={v[k]} onChange={(x) => set({ ...v, [k]: x })} />)}<p className="sm:col-span-2 text-navy-700">Running costs are what you pay even when nothing sells: rent, power, data and salaries.</p></form>
      <section className="panel" aria-live="polite">
        <h2 className="title-big break-words">{r ? naira(Math.ceil(r.price)) : "Your price"}</h2>
        {!r ? <p className="text-lg mt-3">Fill in every box. Items sold a month must be more than 0.</p> : <><p className="text-lg mt-2 mb-6">Charge at least this for one item.</p><Results items={[
          ["Materials and work", naira(r.direct)], ["Its share of running costs", naira(r.share)], ["Profit", naira(r.profit)],
          ["Sales to cover the month", r.breakEven === null ? "–" : r.breakEven.toLocaleString("en-NG"), r.breakEven === null ? "At this price a sale leaves nothing for running costs." : `Every sale after that is profit. You expect ${n("perMonth").toLocaleString("en-NG")}.`],
        ]} /></>}
      </section>
    </div>
  );
}
