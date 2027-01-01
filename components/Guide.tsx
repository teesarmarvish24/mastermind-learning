"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Answer = { need: string; say: string; go: [label: string, href: string][] };
const PEOPLE: { who: string; needs: Answer[] }[] = [
  { who: "a student", needs: [
    { need: "help with a course", say: "Join live tutorials for 300 to 500 level. Each class is kept in your account afterwards.", go: [["See how they work", "/learning"], ["Ask about tutorials", "/learning#enquire"]] },
    { need: "a plan before my exams", say: "Enter your exam dates and topics. The planner spreads them out and brings each one back before you forget it.", go: [["Open the study planner", "/learning/planner"]] },
    { need: "to know what grade I can still get", say: "Enter your results so far. You see your GPA and the average you need from here.", go: [["Open the grade calculator", "/learning/grades"]] },
    { need: "to remember what I read", say: "Paste your notes as questions and answers. The cards come back just before you would forget them.", go: [["Open the flashcards", "/learning/flashcards"]] },
  ] },
  { who: "a business owner", needs: [

    { need: "to deliver on time", say: "Enter your team and the orders waiting. You see the date you can honestly promise.", go: [["Work out my date", "/scaleup/delivery-dates"]] },
    { need: "to set the right price", say: "Add up materials, time and running costs. You see the least you can charge and still make a profit.", go: [["Work out my price", "/scaleup/price"]] },
    { need: "to know what to fix first", say: "Ten questions find the one thing that limits your business. You get a report straight away, free.", go: [["Start the diagnosis", "/scaleup/signup?redirectedFrom=/scaleup/portal/diagnosis"]] },
  ] },
  { who: "an engineer", needs: [
    { need: "to learn Ansys", say: "Live online classes in structures, fluids and advanced FEA. The first module starts from the beginning.", go: [["See the three modules", "/simulation-mastery#modules"]] },
    { need: "to check a beam", say: "Six common cases, with deflection, stress and safety factor.", go: [["Open the beam calculator", "/simulation-mastery/beam"]] },
    { need: "to know my mesh is fine enough", say: "Put in one result from three meshes. You see how far the finest may be from the true value.", go: [["Open the mesh check", "/simulation-mastery/mesh-check"]] },
    { need: "to set up a CFD mesh", say: "Get the first layer height for your target y+, and how many layers to use.", go: [["Open the mesh calculator", "/simulation-mastery/first-layer"]] },
  ] },
];

/** One sentence the visitor finishes by choosing. The answer appears beneath it. */
export default function Guide() {
  const [who, setWho] = useState(0), [need, setNeed] = useState(0);
  const needs = PEOPLE[who].needs, answer = needs[need];
  const choose = "focus-ring title-mid text-left py-2 min-h-11 border-b-[3px] transition-colors duration-200";
  const look = (on: boolean) => (on ? "border-flame text-white" : "border-transparent text-navy-400 hover:text-white");
  return (
    <section className="on-navy" aria-labelledby="guide">
      <div className="wrap py-20 lg:py-28">
        <h2 id="guide" className="title-big">Where should you start?</h2>
        <div className="grid lg:grid-cols-[4fr_5fr_5fr] gap-10 lg:gap-14 mt-12">
          <div role="group" aria-label="I am"><p className="text-navy-200 text-lg mb-2">I am</p><div className="flex flex-wrap lg:flex-col items-start gap-x-6">{PEOPLE.map((p, i) => <button key={p.who} type="button" aria-pressed={i === who} onClick={() => { setWho(i); setNeed(0); }} className={`${choose} ${look(i === who)}`}>{p.who}</button>)}</div></div>
          <div role="group" aria-label="I need"><p className="text-navy-200 text-lg mb-2">and I need</p><div key={who} className="enter flex flex-col items-start">{needs.map((n, i) => <button key={n.need} type="button" aria-pressed={i === need} onClick={() => setNeed(i)} className={`${choose} ${look(i === need)}`}>{n.need}</button>)}</div></div>
          <div aria-live="polite" className="bg-white text-navy-950 rounded-xl p-7 sm:p-9 self-start min-h-[19rem] flex flex-col"><div key={`${who}-${need}`} className="answer flex flex-col flex-1"><p className="text-xl leading-relaxed mb-8">{answer.say}</p><div className="mt-auto grid gap-3 justify-items-start">{answer.go.map(([label, href], i) => <Link key={href} href={href} className={`btn focus-ring ${i ? "btn-plain" : ""}`}>{label}<ArrowRight aria-hidden="true" size={19} /></Link>)}</div></div></div>
        </div>
      </div>
    </section>
  );
}
