"use client";

import Link from "next/link";
import { useState } from "react";

const QUIZ = [
  { ask: "A beam is fixed to a wall at one end and carries a load at the free end. Where is the bending moment largest?", options: ["At the free end", "In the middle", "At the wall"], right: 2, why: "The moment is the load times its distance. The wall is furthest from the load, so the moment there is P × L." },
  { ask: "Slow, smooth flow in a pipe. You double the diameter and keep the same pressure drop over the same length. How much more flows?", options: ["2 times", "4 times", "16 times"], right: 2, why: "In laminar flow the flow rate depends on the diameter to the fourth power, and 2⁴ = 16." },
  { ask: "A second-order control system has a damping ratio of 0.2. What does its step response do?", options: ["Goes past the target, then settles", "Rises slowly without passing the target", "Swings for ever"], right: 0, why: "Below 1 the system is underdamped. It overshoots and swings with less height each time until it settles." },
];

export default function SampleQuiz() {
  const [at, setAt] = useState(0), [picked, setPicked] = useState<number | null>(null), [score, setScore] = useState(0);
  const q = QUIZ[at], done = at >= QUIZ.length;
  const pick = (i: number) => { if (picked === null) { setPicked(i); if (i === q.right) setScore(score + 1); } };
  return (
    <section id="quiz" aria-label="Try a quiz" aria-live="polite" className="panel text-navy-950 lg:!p-10 min-h-[36rem] sm:min-h-[31rem] scroll-mt-20">
        {done ? (
          <div className="answer"><p className="title-big">{score} out of {QUIZ.length}</p><p className="text-lg mt-4 max-w-[34rem]">{score === QUIZ.length ? "All correct." : "Go through the ones you missed once more. Trying again after a mistake is how it stays with you."}</p><div className="flex flex-wrap gap-3 mt-8"><Link href="/learning/signup" className="btn btn-navy focus-ring">Create a free account</Link><button type="button" onClick={() => { setAt(0); setPicked(null); setScore(0); }} className="btn btn-plain focus-ring">Try again</button></div></div>
        ) : (
          <div key={at} className="answer">
            <p className="text-navy-700">Try one now: question {at + 1} of {QUIZ.length}</p>
            <h2 className="title-small lg:!text-[1.75rem] mt-2 mb-7">{q.ask}</h2>
            <div className="grid gap-3">
              {q.options.map((o, i) => {
                const shown = picked !== null, right = i === q.right;
                return <button key={o} type="button" disabled={shown} onClick={() => pick(i)} className={`focus-ring text-left text-lg rounded-lg border-2 px-5 min-h-14 py-3 transition-[background-color,border-color,transform] duration-200 enabled:active:scale-[.98] ${shown && right ? "bg-navy-800 border-navy-800 text-white" : shown && i === picked ? "border-accent" : "border-navy-300 enabled:hover:border-navy-800"}`}>{o}{shown && right && <strong className="float-right">Correct</strong>}{shown && !right && i === picked && <strong className="float-right text-accent">Your answer</strong>}</button>;
              })}
            </div>
            {picked !== null && <div className="answer mt-6"><p className="text-lg">{q.why}</p><button type="button" onClick={() => { setAt(at + 1); setPicked(null); }} className="btn btn-navy focus-ring mt-6">{at + 1 < QUIZ.length ? "Next question" : "See my score"}</button></div>}
          </div>
        )}
    </section>
  );
}
