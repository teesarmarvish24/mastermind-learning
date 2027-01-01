"use client";

import { X } from "lucide-react";
import { degreeClass, gpa, GRADES, MAX_GPA, needed, together, type Grade } from "@/lib/gpa";
import { useSaved } from "@/lib/use-saved";
import { NumberField, Results } from "./fields";

type Row = { code: string; units: string; grade: Grade | "" };
type Kept = { rows: Row[]; units: string; cgpa: string; left: string; target: string };
const blank = (): Row => ({ code: "", units: "", grade: "" });
const EMPTY: Kept = { rows: [blank(), blank(), blank(), blank()], units: "", cgpa: "", left: "", target: "4.5" };
const valid = (v: unknown): v is Kept => {
  const k = v as Kept;
  return !!k && [k.units, k.cgpa, k.left, k.target].every((t) => typeof t === "string") && Array.isArray(k.rows) && k.rows.length > 0 && k.rows.every((r) => r && typeof r.code === "string" && typeof r.units === "string" && (r.grade === "" || r.grade in GRADES));
};
const within = (v: string, max: number) => { const n = Number(v); return v !== "" && n >= 0 && n <= max ? n : null; };

export default function Grades() {
  const [kept, save] = useSaved("grades", EMPTY, valid);
  const change = (i: number, more: Partial<Row>) => save({ ...kept, rows: kept.rows.map((r, n) => (n === i ? { ...r, ...more } : r)) });
  const now = gpa(kept.rows.flatMap((r) => (r.grade && within(r.units, 30) ? [{ units: Number(r.units), grade: r.grade }] : [])));
  const units = within(kept.units, 400) ?? 0, old = within(kept.cgpa, MAX_GPA);
  const before = { units: old === null ? 0 : units, gpa: old ?? 0 };
  const all = together(before, now), left = within(kept.left, 400), target = within(kept.target, MAX_GPA);
  const need = left && target !== null && all.units ? needed(all, left, target) : null;

  return (
    <div className="grid lg:grid-cols-[6fr_5fr] gap-8 items-start">
      <div className="space-y-8">
        <section className="panel">
          <h2 className="title-mid mb-5">This semester’s courses</h2>
          <div className="space-y-3">
            {kept.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_2.75rem] sm:grid-cols-[1fr_4.5rem_5rem_2.75rem] gap-2 items-end max-sm:pb-4 max-sm:border-b border-navy-200">
                <label className="label max-sm:col-span-3">{i ? <span className="sm:sr-only">Course {i + 1}</span> : "Course"}<input value={r.code} maxLength={30} placeholder={i ? "" : "MEG 201"} onChange={(e) => change(i, { code: e.target.value })} className="field !px-3" /></label>
                <label className="label">{i ? <><span className="sm:hidden" aria-hidden="true">Units</span><span className="sr-only">Units for course {i + 1}</span></> : "Units"}<input type="number" inputMode="numeric" min={0} max={30} value={r.units} onChange={(e) => change(i, { units: e.target.value })} className="field !px-3" /></label>
                <label className="label">{i ? <><span className="sm:hidden" aria-hidden="true">Grade</span><span className="sr-only">Grade for course {i + 1}</span></> : "Grade"}<select value={r.grade} onChange={(e) => change(i, { grade: e.target.value as Grade | "" })} className="field !px-3"><option value=""> </option>{Object.keys(GRADES).map((g) => <option key={g}>{g}</option>)}</select></label>
                <button type="button" disabled={kept.rows.length === 1} onClick={() => save({ ...kept, rows: kept.rows.filter((_, n) => n !== i) })} aria-label={`Remove course ${i + 1}`} className="focus-ring h-[3.25rem] inline-flex items-center justify-center disabled:opacity-30"><X aria-hidden="true" size={20} /></button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-5">{kept.rows.length < 30 && <button type="button" onClick={() => save({ ...kept, rows: [...kept.rows, blank()] })} className="btn btn-plain focus-ring">Add a course</button>}<button type="button" onClick={() => save(EMPTY)} className="focus-ring px-3 underline underline-offset-4">Clear everything</button></div>
        </section>
        <section className="panel"><h2 className="title-mid mb-5">Earlier semesters</h2><div className="grid sm:grid-cols-2 gap-5"><NumberField label="Units completed" value={kept.units} max={400} onChange={(v) => save({ ...kept, units: v })} /><NumberField label="CGPA so far" value={kept.cgpa} max={MAX_GPA} step={0.01} onChange={(v) => save({ ...kept, cgpa: v })} /></div></section>
      </div>
      <section className="panel lg:sticky lg:top-24" aria-live="polite">
        <h2 className="title-mid mb-5">Your result</h2>
        <Results items={[
          ["GPA this semester", now.units ? now.gpa.toFixed(2) : "–", now.units ? `From ${now.units} units` : "Choose units and a grade for each course."],
          ["CGPA", all.units ? all.gpa.toFixed(2) : "–", all.units ? degreeClass(all.gpa) : undefined],
        ]} />
        <h3 className="title-small mt-8 mb-4">What do I need next?</h3>
        <div className="grid grid-cols-2 gap-4"><NumberField label="Target CGPA" value={kept.target} max={MAX_GPA} step={0.1} onChange={(v) => save({ ...kept, target: v })} /><NumberField label="Units left" value={kept.left} max={400} onChange={(v) => save({ ...kept, left: v })} /></div>
        {need !== null && <p className="text-lg mt-5">{need > MAX_GPA ? <>A CGPA of {target} is out of reach with {left} units left. The most you can finish with is <strong>{together(all, { units: left!, gpa: MAX_GPA }).gpa.toFixed(2)}</strong>.</>
          : need <= 0 ? <>You will finish above {target} whatever happens in the units left.</> : <>You need an average of <strong>{need.toFixed(2)}</strong> over the next {left} units.</>}</p>}
      </section>
    </div>
  );
}
