"use client";

import { useState } from "react";
import { capacity } from "@/lib/capacity";
import { showDay } from "@/lib/days";
import { useToday } from "@/lib/use-saved";
import { figure, NumberField, Results } from "./fields";

const FIELDS = [
  ["people", "People who do the work", "", 1, 500], ["hoursPerDay", "Hours each works a day", "", 0.5, 24], ["daysPerWeek", "Working days a week", "", 1, 7],
  ["hoursPerJob", "Hours of work in one order", "", 0.1, 2000], ["waiting", "Orders waiting now", "", 0, 100000], ["newPerWeek", "New orders a week", "", 0, 100000], ["spare", "Time lost to problems", "%", 0, 90],
] as const;
type Key = (typeof FIELDS)[number][0];

export default function Delivery() {
  const now = useToday();
  const [v, set] = useState<Record<Key, string>>({ people: "2", hoursPerDay: "8", daysPerWeek: "6", hoursPerJob: "6", waiting: "20", newPerWeek: "12", spare: "15" });
  const ok = FIELDS.every(([k, , , min, max]) => v[k] !== "" && Number(v[k]) >= min && Number(v[k]) <= max);
  const n = (k: Key) => Number(v[k]);
  const r = ok && now ? capacity({ people: n("people"), hoursPerDay: n("hoursPerDay"), daysPerWeek: n("daysPerWeek"), hoursPerJob: n("hoursPerJob"), waiting: n("waiting"), newPerWeek: n("newPerWeek"), spare: n("spare") / 100 }, now) : null;
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <form className="panel grid sm:grid-cols-2 gap-5" onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map(([k, label, unit, min, max]) => <NumberField key={k} label={label} unit={unit} min={min} max={max} value={v[k]} onChange={(x) => set({ ...v, [k]: x })} />)}
      </form>
      <section className="panel" aria-live="polite">
        <h2 className="title-mid">{r?.promise ? <>Promise {showDay(r.promise, { weekday: "long", day: "numeric", month: "long" })}</> : "Your date"}</h2>
        {!r ? <p className="text-lg mt-3">{now && "Fill in every box with a number to see your date."}</p> : <>
          <p className="text-lg mt-2 mb-6">{r.promise ? "That is the earliest honest date for an order placed today." : "At this pace the queue is more than ten years long. Check the numbers."}</p>
          <Results items={[
            ["Orders you can finish a week", figure(r.perWeek)],
            ["How full your week is", `${Math.round(r.load * 100)}%`, r.load > 1 ? "More orders come in than go out." : r.load > 0.85 ? "Nearly full. One bad week will make orders late." : "There is room for more orders."],
            r.clearedInWeeks === null ? ["Queue grows by", `${figure(r.growth)} orders a week`, `You would need ${r.peopleNeeded} ${r.peopleNeeded === 1 ? "person" : "people"} to keep up.`] : ["Waiting orders cleared in", `${figure(r.clearedInWeeks)} weeks`, "With new orders still arriving."],
          ]} />
        </>}
      </section>
    </div>
  );
}
