"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  ["Order written down", "2 shirts, size L, white"],
  ["Deposit matched", "₦15,000 of ₦30,000"],
  ["Work booked in", "Cutting, Thursday 10:00"],
  ["Customer told", "“Ready Saturday. We’ll message you.”"],
  ["Owner notified", "No typing needed"],
];

/** One example order going through an automated business, step by step. */
export default function OrderRun() {
  const [done, setDone] = useState(STEPS.length);
  const [ran, setRan] = useState(false);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function send() {
    clearInterval(timer.current);
    setDone(0);
    setRunning(true);
    setRan(true);
    let step = 0;
    timer.current = setInterval(() => {
      step += 1;
      setDone(step);
      if (step === STEPS.length) { clearInterval(timer.current); setRunning(false); }
    }, 480);
  }

  return (
    <div className="grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 items-center">
      <div>
        <p className="text-sm font-semibold mb-3">Example: a customer writes at 11:42 pm</p>
        <p className="bg-navy-950 text-white text-xl sm:text-2xl leading-snug p-6 rounded-2xl rounded-bl-none">
          Good evening. I want 2 white shirts, size L. I have sent the deposit.
        </p>
        <button type="button" onClick={send} disabled={running} className="focus-ring btn-press mt-6 bg-white text-navy-950 font-bold px-7 py-4 rounded-md disabled:opacity-80">
          {running ? "Running…" : ran ? "Run it again" : "Send this order"}
        </button>
      </div>
      <div className="bg-white text-navy-950 ticket px-6 sm:px-10 py-10">
        <div className="flex justify-between items-baseline border-b-2 border-navy-950 pb-4">
          <p className="font-display text-2xl sm:text-3xl font-semibold">Order 1042</p>
          <p className="text-sm font-semibold" role="status">{done === STEPS.length ? "Done. Nobody woke up." : running ? `Step ${done + 1} of ${STEPS.length}` : "Waiting"}</p>
        </div>
        <ol>
          {STEPS.map(([name, detail], i) => {
            const on = i < done;
            return (
              <li key={name} className="grid grid-cols-[2.25rem_1fr] sm:grid-cols-[2.25rem_1fr_1.2fr] items-center gap-x-3 py-3.5 border-b border-navy-100">
                <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
                  <circle cx="14" cy="14" r="12.5" fill={on ? "#040A14" : "none"} stroke="#040A14" strokeWidth="1.5" strokeDasharray={on ? "0" : "3 3"} />
                  <path d="M8.5 14.5l4 4 7.5-8.5" fill="none" stroke="#E9B27A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={`tick ${on ? "on" : ""}`} />
                </svg>
                <span className="font-semibold">{name}</span>
                <span className={`col-start-2 sm:col-start-3 text-navy-700 transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`}>{detail}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
