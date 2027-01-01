"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import LeadForm from "@/components/LeadForm";
import { check, QUESTIONS } from "@/lib/business-check";

export default function Check() {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [shown, setShown] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = check(answers), left = QUESTIONS.filter((_, i) => answers[i] === undefined).length;

  return (
    <div className="space-y-8">
      <form className="panel" onSubmit={(e) => { e.preventDefault(); setShown(true); requestAnimationFrame(() => { heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: "center" }); }); }}>
        <ol className="space-y-9">
          {QUESTIONS.map((q, i) => (
            <li key={q.ask}><fieldset>
              <legend className="title-small mb-4">{i + 1}. {q.ask}</legend>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5">{q.answers.map((a, n) => <label key={a} className="choice py-2"><input type="radio" required name={`q${i}`} checked={answers[i] === n} onChange={() => { const next = [...answers]; next[i] = n; setAnswers(next); }} className="sr-only" />{a}</label>)}</div>
            </fieldset></li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-4 mt-10"><button className="btn btn-navy focus-ring">Show my result</button><p role="status" className="text-navy-800">{left ? `${left} of ${QUESTIONS.length} questions left` : "All answered"}</p></div>
      </form>

      {shown && result && <>
        <section className="panel" aria-labelledby="result">
          <h2 id="result" ref={heading} tabIndex={-1} className="title-big outline-none">You scored {result.total} out of 100</h2>
          <p className="text-lg mt-3 mb-8">{result.areas[0].score === 100 ? "You have all eight covered. Keep measuring, so you notice when something slips." : <>Fix <strong>{result.areas[0].area.toLowerCase()}</strong> first. It is your weakest area.</>}</p>
          <ol>
            {result.areas.map((a) => (
              <li key={a.area} className="py-6 border-t border-navy-200 grid sm:grid-cols-[11rem_1fr] gap-x-8 gap-y-3">
                <div><h3 className="title-small">{a.area}</h3><p className="tabular-nums">{a.score} out of 100</p><div className="h-1.5 bg-navy-100 mt-2" aria-hidden="true"><div className="h-full bg-navy-800 origin-left transition-transform" style={{ transform: `scaleX(${a.score / 100})` }} /></div></div>
                {a.score < 100 && <div><p className="font-semibold text-lg">{a.title}</p><p className="text-navy-900 mt-1 leading-relaxed">{a.text}</p>{a.area === "Delivery" && <Link href="/scaleup/delivery-dates" className="focus-ring plain-link inline-block py-2">Open the delivery date calculator</Link>}</div>}
              </li>
            ))}
          </ol>
        </section>
        <section className="grid lg:grid-cols-[4fr_7fr] gap-8"><div><h2 className="title-mid">Want help fixing it?</h2><p className="text-lg mt-3">Send us a message. Your score goes with it, so you don’t have to explain everything again.</p></div><div className="panel"><LeadForm kind="business" score={`Total ${result.total}, ${result.areas.map((a) => `${a.area} ${a.score}`).join(", ")}`} /></div></section>
      </>}
    </div>
  );
}
