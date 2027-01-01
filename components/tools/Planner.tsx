"use client";

import { Plus, X } from "lucide-react";
import { useMemo } from "react";
import { addDays, isDay, showDay } from "@/lib/days";
import { calendar } from "@/lib/ics";
import { plan } from "@/lib/planner";
import { useSaved, useToday } from "@/lib/use-saved";
import { download, NumberField } from "./fields";

type Entry = { name: string; exam: string; topics: string };
type Kept = { subjects: Entry[]; perDay: string; off: number[] };
const EMPTY: Kept = { subjects: [{ name: "", exam: "", topics: "" }], perDay: "3", off: [0] };
const DAYS = [["Mon", 1], ["Tue", 2], ["Wed", 3], ["Thu", 4], ["Fri", 5], ["Sat", 6], ["Sun", 0]] as const;
const valid = (v: unknown): v is Kept => {
  const k = v as Kept;
  return !!k && typeof k.perDay === "string" && Array.isArray(k.off) && Array.isArray(k.subjects) && k.subjects.length > 0 && k.subjects.every((s) => s && [s.name, s.exam, s.topics].every((t) => typeof t === "string"));
};

export default function Planner() {
  const now = useToday();
  const [kept, save] = useSaved("study-plan", EMPTY, valid);
  const perDay = Math.min(12, Math.max(1, Math.floor(Number(kept.perDay)) || 1));
  const change = (i: number, more: Partial<Entry>) => save({ ...kept, subjects: kept.subjects.map((s, n) => (n === i ? { ...s, ...more } : s)) });

  const { result, ready } = useMemo(() => {
    const ready = kept.subjects.map((s) => ({ name: s.name.trim(), exam: s.exam, topics: [...new Set(s.topics.split("\n").map((t) => t.trim()).filter(Boolean))].slice(0, 200) })).filter((s) => s.name && isDay(s.exam) && s.topics.length);
    return { ready, result: now && ready.length ? plan(ready, { start: now, perDay, off: kept.off }) : null };
  }, [kept, now, perDay]);

  const addToCalendar = () => download("study-plan.ics", calendar(result!.days.map((d) => ({
    id: `plan-${d.day}`, day: d.day, title: `Study: ${[...new Set(d.sessions.map((s) => s.subject))].join(", ")}`,
    notes: d.sessions.map((s) => `${s.kind === "learn" ? "Learn" : "Test yourself on"} ${s.subject}: ${s.topic}`).join("\n"),
  }))), "text/calendar");

  return (
    <div className="grid lg:grid-cols-[5fr_6fr] gap-8 items-start">
      <form className="panel space-y-8 print:hidden" onSubmit={(e) => e.preventDefault()}>
        {kept.subjects.map((s, i) => (
          <fieldset key={i} className="space-y-4">
            <legend className="title-small flex w-full items-center justify-between">Subject {i + 1}
              {kept.subjects.length > 1 && <button type="button" onClick={() => save({ ...kept, subjects: kept.subjects.filter((_, n) => n !== i) })} aria-label={`Remove subject ${i + 1}`} className="focus-ring w-11 h-11 inline-flex items-center justify-center"><X aria-hidden="true" size={20} /></button>}
            </legend>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="label">Name<input value={s.name} maxLength={80} onChange={(e) => change(i, { name: e.target.value })} className="field" placeholder="Thermodynamics" /></label>
              <label className="label">Exam date<input type="date" value={s.exam} min={now ? addDays(now, 1) : undefined} max={now ? addDays(now, 366) : undefined} onChange={(e) => change(i, { exam: e.target.value })} className="field" /></label>
            </div>
            <label className="label">Topics, one on each line<textarea rows={4} maxLength={6000} value={s.topics} onChange={(e) => change(i, { topics: e.target.value })} className="field" placeholder={"First law\nSecond law\nEntropy"} /></label>
          </fieldset>
        ))}
        {kept.subjects.length < 12 && <button type="button" onClick={() => save({ ...kept, subjects: [...kept.subjects, { name: "", exam: "", topics: "" }] })} className="focus-ring btn btn-plain"><Plus aria-hidden="true" size={18} /> Add a subject</button>}
        <NumberField label="Study sessions a day" value={kept.perDay} min={1} max={12} step={1} onChange={(v) => save({ ...kept, perDay: v })} />
        <fieldset><legend className="font-semibold mb-3">Rest days</legend><div className="flex flex-wrap gap-2">
          {DAYS.map(([name, n]) => <label key={n} className="choice font-semibold"><input type="checkbox" className="sr-only" checked={kept.off.includes(n)} onChange={(e) => save({ ...kept, off: e.target.checked ? [...kept.off, n] : kept.off.filter((d) => d !== n) })} />{name}</label>)}
        </div></fieldset>
      </form>

      <section aria-labelledby="your-plan" className="panel">
        <h2 id="your-plan" className="title-mid">Your timetable</h2>
        {!result ? <p className="text-navy-800 text-lg mt-3">Add a subject with its exam date and topics. Your timetable appears here as you type.</p>
          : !result.days.length ? <p className="text-navy-800 text-lg mt-3">There are no study days before {ready.length > 1 ? "these exams" : "this exam"}. Check the date and your rest days.</p> : <>
            <div className="flex flex-wrap gap-3 mt-5 print:hidden"><button type="button" onClick={addToCalendar} className="btn btn-navy focus-ring">Add to my calendar</button><button type="button" onClick={() => window.print()} className="btn btn-plain focus-ring">Print</button></div>
            {result.missed.length > 0 && <p role="alert" className="mt-5 border-l-4 border-accent pl-4">{result.missed.length} {result.missed.length === 1 ? "topic does" : "topics do"} not fit before the exam: {result.missed.slice(0, 6).map((m) => m.topic).join(", ")}{result.missed.length > 6 ? " and others" : ""}. Add sessions or take fewer rest days.</p>}
            <ol className="mt-6 max-h-[44rem] overflow-y-auto print:max-h-none" tabIndex={0} aria-label="Study days">
              {result.days.map((d) => (
                <li key={d.day} className="grid grid-cols-[6.5rem_1fr] gap-4 py-4 border-t border-navy-200 break-inside-avoid">
                  <p className="font-semibold">{d.day === now ? "Today" : showDay(d.day)}</p>
                  <ul className="space-y-1.5">{d.sessions.map((s) => <li key={`${s.subject} ${s.topic}`} className="break-words"><span className={s.kind === "learn" ? "font-semibold" : "text-navy-700"}>{s.kind === "learn" ? "Learn" : "Test yourself"}</span>: {s.topic} <span className="text-navy-700">({s.subject})</span></li>)}</ul>
                </li>
              ))}
            </ol>
          </>}
      </section>
    </div>
  );
}
