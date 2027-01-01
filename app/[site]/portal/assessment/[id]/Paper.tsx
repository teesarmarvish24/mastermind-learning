"use client";

import { useState, useTransition } from "react";
import { useSaved } from "@/lib/use-saved";
import { sendPaper } from "../../actions";

type Answers = Record<string, { choice?: number; written?: string }>;
const valid = (v: unknown): v is Answers => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v).every((a) => a && typeof a === "object");
const EMPTY: Answers = {};

/** Answers are kept on this device until they are sent, so a lost connection loses nothing. */
export default function Paper({ id, person, questions }: { id: string; person: string; questions: { id: string; prompt: string; options: string[] | null; points: number }[] }) {
  const [answers, setAnswers] = useSaved<Answers>(`assessment-${id}-${person}`, EMPTY, valid);
  const [sure, setSure] = useState(false), [problem, setProblem] = useState(""), [busy, start] = useTransition();
  const left = questions.filter((q) => (q.options ? !answers[q.id]?.choice : !answers[q.id]?.written?.trim())).length;
  const set = (q: string, answer: Answers[string]) => { setSure(false); setAnswers({ ...answers, [q]: answer }); };
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (!sure) { setSure(true); return; }
      setProblem("");
      start(async () => { const r = await sendPaper(id, answers).catch(() => ({ error: "Your answers could not be sent. They are still here, so please try again." })); if (r.error) setProblem(r.error); else setAnswers(EMPTY); });
    }}>
      <ol className="space-y-10">
        {questions.map((q, i) => (
          <li key={q.id}><fieldset disabled={busy}>
            <legend className="font-semibold text-lg mb-3 break-words whitespace-pre-line">{i + 1}. {q.prompt} <span className="font-normal text-navy-700">({q.points} {q.points === 1 ? "mark" : "marks"})</span></legend>
            {q.options ? <div className="space-y-2">{q.options.map((o, n) => <label key={n} className="flex items-start gap-3 min-h-11 px-4 py-2.5 border border-navy-300"><input type="radio" name={q.id} checked={answers[q.id]?.choice === n + 1} onChange={() => set(q.id, { choice: n + 1 })} className="w-5 h-5 mt-0.5 shrink-0 accent-navy-800" /><span className="min-w-0 break-words">{o}</span></label>)}</div>
              : <textarea aria-label={`Answer to question ${i + 1}`} rows={7} maxLength={8000} value={answers[q.id]?.written ?? ""} onChange={(e) => set(q.id, { written: e.target.value })} className="field" />}
          </fieldset></li>
        ))}
      </ol>
      <div className="mt-10 pt-6 border-t border-navy-200">
        <p role="status" className="text-lg mb-4">{sure ? `${left ? `${left} ${left === 1 ? "question has" : "questions have"} no answer. ` : ""}You can send this only once. Send it now?` : left ? `${left} still to answer. Your answers are kept on this device until you send them.` : "All questions answered."}</p>
        <div className="flex flex-wrap gap-3"><button disabled={busy} className="btn btn-navy focus-ring disabled:opacity-60">{busy ? "Sending…" : sure ? "Yes, send my answers" : "Send my answers"}</button>{sure && !busy && <button type="button" onClick={() => setSure(false)} className="btn btn-plain focus-ring">Not yet</button>}</div>
        <p role="alert" className="text-red-800 mt-3">{problem}</p>
      </div>
    </form>
  );
}
