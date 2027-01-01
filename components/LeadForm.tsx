"use client";

import { useState } from "react";
import { PRACTICES, type Practice } from "@/lib/practices";

const field = "mt-2 w-full bg-white text-navy-950 border-2 border-navy-300 px-4 py-3.5 font-normal focus-ring";

export default function LeadForm({ practice }: { practice?: Practice }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [problem, setProblem] = useState("");

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("busy");
    setProblem("");
    try {
      const reply = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!reply.ok) throw new Error((await reply.json()).error);
      setState("sent");
    } catch (error) {
      setState("idle");
      setProblem((error instanceof Error && error.message) || "Your message was not sent. Please try again.");
    }
  }

  if (state === "sent") return <p role="status" className="font-display text-3xl font-semibold leading-snug">Thank you. We have your message and will reply by email.</p>;
  return (
    <form onSubmit={send} className="space-y-6 font-semibold">
      {practice ? <input type="hidden" name="practice" value={practice} /> : (
        <fieldset>
          <legend className="mb-3">What is it about?</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {PRACTICES.map((p, i) => (
              <label key={p} className="relative flex items-center bg-white text-navy-950 border-2 border-navy-300 px-4 py-3.5 cursor-pointer has-[:checked]:bg-navy-800 has-[:checked]:border-navy-800 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
                <input type="radio" name="practice" value={p} defaultChecked={i === PRACTICES.length - 1} className="sr-only" />{p}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="grid sm:grid-cols-2 gap-6">
        <label className="block">Your name<input name="name" required maxLength={120} autoComplete="name" className={field} /></label>
        <label className="block">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></label>
      </div>
      <label className="block">{practice === "ScaleUp" ? "What is slowing your business down?" : "What do you need?"}<textarea name="message" required minLength={5} maxLength={4000} rows={4} className={field} /></label>
      <button disabled={state === "busy"} className="focus-ring btn-press bg-navy-950 text-white font-bold px-8 py-4 rounded-md disabled:opacity-70">{state === "busy" ? "Sending…" : "Send message"}</button>
      <p role="alert" className="text-red-800">{problem}</p>
    </form>
  );
}
