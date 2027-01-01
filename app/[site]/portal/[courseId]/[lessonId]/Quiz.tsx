"use client";

import { useState, useTransition } from "react";
import { markQuiz, type Marked } from "../../actions";

/** The answers are not in this page: the server marks the quiz and sends them back. */
export default function Quiz({ lesson, questions, best }: { lesson: string; questions: { id: string; prompt: string; options: string[] }[]; best: string | null }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Marked | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); setProblem(""); start(async () => { const r = await markQuiz(lesson, answers).catch(() => null); if (r) setMarked(r); else setProblem("Your quiz could not be marked. Your answers are still here, so please try again."); }); }}>
      {best && !marked && <p className="mb-6 text-navy-800">Your best so far: {best}</p>}
      <ol className="space-y-8">
        {questions.map((q, i) => {
          const result = marked?.questions.find((m) => m.id === q.id);
          return (
            <li key={q.id}><fieldset disabled={!!marked || busy}>
              <legend className="font-semibold text-lg mb-3 break-words">{i + 1}. {q.prompt}</legend>
              <div className="space-y-2">
                {q.options.map((o, n) => {
                  const right = result?.correct === n + 1, wrong = result && !right && answers[q.id] === n + 1;
                  return (
                    <label key={n} className={`flex items-start gap-3 min-h-11 px-4 py-2.5 border ${right ? "border-green-800 bg-green-50" : wrong ? "border-red-800 bg-red-50" : "border-navy-300"}`}>
                      <input type="radio" required name={q.id} checked={answers[q.id] === n + 1} onChange={() => setAnswers({ ...answers, [q.id]: n + 1 })} className="w-5 h-5 mt-0.5 shrink-0 accent-navy-800" />
                      <span className="min-w-0 break-words">{o}{right && <strong className="text-green-900"> (right answer)</strong>}{wrong && <strong className="text-red-900"> (your answer)</strong>}</span>
                    </label>
                  );
                })}
              </div>
              {result?.explanation && <p className="mt-3 border-l-4 border-navy-300 pl-4 whitespace-pre-line break-words">{result.explanation}</p>}
            </fieldset></li>
          );
        })}
      </ol>
      <div className="mt-8" role="status">{marked && <p className="title-mid mb-4">You got {marked.score} of {marked.total}.</p>}</div>
      {marked ? <button type="button" onClick={() => { setMarked(null); setAnswers({}); }} className="btn btn-plain focus-ring">Try again</button> : <button disabled={busy} className="btn btn-navy focus-ring disabled:opacity-60">{busy ? "Marking…" : "Mark my answers"}</button>}
      <p role="alert" className="text-red-800 mt-2">{problem}</p>
    </form>
  );
}
