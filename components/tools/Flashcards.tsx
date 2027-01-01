"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { showDay } from "@/lib/days";
import { dueNow, readCards, review, type Card } from "@/lib/flashcards";
import { useSaved, useToday } from "@/lib/use-saved";

const NONE: Card[] = [], MOST = 1000;
const valid = (v: unknown): v is Card[] => Array.isArray(v) && v.every((c) => c && [c.id, c.front, c.back, c.due].every((t) => typeof t === "string") && Number.isInteger(c.box) && c.box >= 0);

export default function Flashcards() {
  const now = useToday(), [cards, save] = useSaved("flashcards", NONE, valid);
  const [text, setText] = useState(""), [note, setNote] = useState(""), [shown, setShown] = useState(false);
  const due = dueNow(cards, now), card = due[0], next = cards.map((c) => c.due).sort()[0];
  const answer = (right: boolean) => { setShown(false); save(cards.map((c) => (c.id === card.id ? review(c, right, now) : c))); };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const read = readCards(text), room = Math.max(0, MOST - cards.length), made = read.cards.slice(0, room);
    save([...cards, ...made.map((c) => ({ ...c, id: crypto.randomUUID(), box: 0, due: now }))]);
    setText([...read.cards.slice(room).map((c) => `${c.front} = ${c.back}`), ...read.skipped].join("\n"));
    setNote(`${made.length} ${made.length === 1 ? "card" : "cards"} added.${read.cards.length > room ? ` You can keep ${MOST} cards.` : read.skipped.length ? " The lines left in the box need an = between the question and the answer." : ""}`);
  };
  return (
    <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
      <section className="on-navy rounded-xl p-6 sm:p-10 min-h-[26rem] flex flex-col" aria-live="polite">
        {card ? <>
          <p className="text-navy-100">{due.length} {due.length === 1 ? "card" : "cards"} to go through</p>
          <div key={card.id + shown} className="answer flex-1 grid place-items-center text-center py-8 min-w-0"><div className="min-w-0 max-w-full"><p className={`break-words whitespace-pre-line ${shown ? "text-navy-200 text-lg" : "title-big"}`}>{card.front}</p>{shown && <p className="title-big break-words mt-4">{card.back}</p>}</div></div>
          {shown ? <div className="grid sm:grid-cols-2 gap-3"><button type="button" onClick={() => answer(false)} className="btn btn-plain focus-ring">I didn’t know it</button><button type="button" autoFocus onClick={() => answer(true)} className="btn focus-ring">I knew it</button></div> : <button type="button" onClick={() => setShown(true)} className="btn focus-ring w-full">Show the answer</button>}
        </> : <div className="m-auto text-center"><p className="title-mid">{cards.length ? "You are done for today" : "Add your first cards"}</p><p className="text-lg text-navy-100 mt-3">{cards.length ? <>The next card comes back on {next && showDay(next, { weekday: "long", day: "numeric", month: "long" })}.</> : "Write one on each line, with = between the question and the answer."}</p></div>}
      </section>
      <div className="space-y-8 min-w-0">
        <form onSubmit={add} className="panel"><label className="label">New cards, one on each line<textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} required maxLength={60000} placeholder={"Reynolds number = ρVL ÷ μ\nYield = where steel stops springing back"} className="field" /></label><button className="btn btn-navy focus-ring mt-4">Add cards</button><p role="status" className="mt-3">{note}</p></form>
        {cards.length > 0 && <details className="panel"><summary className="focus-ring cursor-pointer font-semibold py-1">All {cards.length} {cards.length === 1 ? "card" : "cards"}</summary><ul className="divide-y divide-navy-200 mt-3">{cards.map((c) => <li key={c.id} className="flex items-start gap-3 py-2"><span className="flex-1 min-w-0 break-words py-2"><strong>{c.front}</strong><br />{c.back}</span><button type="button" onClick={() => save(cards.filter((x) => x.id !== c.id))} aria-label={`Remove ${c.front}`} className="focus-ring w-11 h-11 grid place-items-center shrink-0"><X aria-hidden="true" size={20} /></button></li>)}</ul></details>}
      </div>
    </div>
  );
}
