"use client";

import { useRef, useState, useTransition } from "react";
import { saveDiagnosis } from "@/app/scaleup/portal/actions";
import { QUESTIONS, TEXT_MAX, type Answer } from "@/lib/diagnosis";
import { useSaved } from "@/lib/use-saved";

type Draft = Partial<Answer>[];
const NONE: Draft = QUESTIONS.map(() => ({}));
const valid = (v: unknown): v is Draft => Array.isArray(v) && v.length === QUESTIONS.length && v.every((a) => a && typeof a === "object");

/** One question at a time. Answers stay on this device until they are saved. `interviewer` adds the notes for ScaleUp. */
export default function Interview({ business, interviewer = false }: { business: string; interviewer?: boolean }) {
  const [answers, setAnswers] = useSaved<Draft>(`diagnosis-${business}`, NONE, valid);
  const [at, setAt] = useState(0), [problem, setProblem] = useState(""), [busy, start] = useTransition(), heading = useRef<HTMLHeadingElement>(null);
  const q = QUESTIONS[at], mine = answers[at], last = at === QUESTIONS.length - 1, missing = answers.findIndex((a) => a.pick === undefined);
  const set = (part: Partial<Answer>) => { setProblem(""); setAnswers(answers.map((a, i) => (i === at ? { ...a, ...part } : a))); };
  const go = (to: number) => { setProblem(""); setAt(to); requestAnimationFrame(() => heading.current?.focus()); };
  function next(e: React.FormEvent) {
    e.preventDefault();
    if (mine.pick === undefined) { setProblem("Choose the answer that is closest."); return; }
    if (!last) { go(at + 1); return; }
    if (missing >= 0) { go(missing); setProblem("This question still needs an answer."); return; }
    start(async () => {
      const result = await saveDiagnosis(answers.map((a) => ({ pick: a.pick, text: a.text ?? "" })), interviewer ? business : undefined).catch((error) => { if (String(error?.digest).startsWith("NEXT_REDIRECT")) throw error; return { error: "Your answers could not be saved. They are still here, so please try again." }; });
      if (result?.error) setProblem(result.error); else setAnswers(NONE);
    });
  }
  return (
    <form onSubmit={next} className="panel !p-0 overflow-hidden">
      <div className="h-2 bg-navy-100" aria-hidden="true"><div className="h-full bg-flame origin-left transition-transform duration-300" style={{ transform: `scaleX(${(at + 1) / QUESTIONS.length})` }} /></div>
      <div key={at} className="answer p-5 sm:p-10">
        <p className="text-navy-700">Question {at + 1} of {QUESTIONS.length}: {q.area}</p>
        <h2 ref={heading} tabIndex={-1} className="title-mid mt-3 outline-none max-w-[44rem]">{q.ask}</h2>
        <p className="text-lg text-navy-800 mt-4">{q.hint}</p>
        {interviewer && <p className={`mt-4 p-4 rounded-lg ${q.key ? "bg-navy-950 text-white" : "bg-navy-100"}`}><strong>Listen for:</strong> {q.listen}</p>}
        <label className="label mt-7">{interviewer ? "What they said" : "Your example (optional, but it makes the report more useful)"}<textarea rows={4} maxLength={TEXT_MAX} value={mine.text ?? ""} onChange={(e) => set({ text: e.target.value })} className="field" /></label>
        <fieldset className="mt-7"><legend className="label">{last ? "What breaks first?" : "Which is closest?"}</legend>
          <div className="grid gap-2 mt-3">{q.picks.map((p, i) => <label key={p} className="choice !flex py-3"><input type="radio" name={`q${at}`} checked={mine.pick === i} onChange={() => set({ pick: i })} className="sr-only" />{p}</label>)}</div>
        </fieldset>
        <p role="alert" className="text-red-800 font-semibold mt-4 min-h-6">{problem}</p>
        <div className="flex flex-wrap gap-3 mt-2">{at > 0 && <button type="button" onClick={() => go(at - 1)} className="btn btn-plain focus-ring">Back</button>}<button disabled={busy} className="btn btn-navy focus-ring disabled:opacity-60">{busy ? "Saving…" : last ? "See the report" : "Next"}</button></div>
      </div>
    </form>
  );
}
