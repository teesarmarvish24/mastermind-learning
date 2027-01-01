"use client";

import { useState } from "react";
import Magnetic from "@/components/motion/Magnetic";
import { PRACTICES, YEARS } from "@/lib/practices";

const Choices = ({ name, title, items, start }: { name: string; title: string; items: readonly string[]; start?: string }) => (
  <fieldset>
    <legend className="mb-3">{title}</legend>
    <div className="flex flex-wrap gap-2.5">
      {items.map((v) => <label key={v} className="choice"><input type="radio" name={name} value={v} required defaultChecked={v === start} className="sr-only" />{v}</label>)}
    </div>
  </fieldset>
);

/** The enquiry form. `tutoring` asks for the school year, `business` asks about the business. */
export default function LeadForm({ kind = "general" }: { kind?: "general" | "tutoring" | "business" }) {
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

  if (state === "sent") return <p role="status" className="title-big self-center">Thank you. We have your message and will reply by email.</p>;
  return (
    <form onSubmit={send} className="space-y-6 font-semibold">
      {kind === "general" ? <Choices name="practice" title="What is it about?" items={PRACTICES} start="Not sure yet" /> : <input type="hidden" name="practice" value={kind === "tutoring" ? "Learning" : "ScaleUp"} />}
      {kind === "tutoring" && <Choices name="year" title="Which year are you in?" items={YEARS} />}
      {kind === "business" && <div className="grid sm:grid-cols-2 gap-5"><label className="block">Business name<input name="business" required maxLength={120} autoComplete="organization" className="field" /></label><label className="block">What do you sell or do?<input name="businessType" required maxLength={120} className="field" /></label></div>}
      <div className="grid sm:grid-cols-2 gap-5">
        <label className="block">Your name<input name="name" required maxLength={120} autoComplete="name" className="field" /></label>
        <label className="block">Phone or WhatsApp (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" /></label>
      </div>
      <label className="block">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
      <label className="block">{{ general: "What do you need?", tutoring: "Which subject, and where are you stuck?", business: "What slows you down most?" }[kind]}<textarea name="message" required minLength={5} maxLength={4000} rows={4} className="field" /></label>
      <Magnetic><button disabled={state === "busy"} className="btn focus-ring disabled:opacity-70">{state === "busy" ? "Sending…" : "Send message"}</button></Magnetic>
      <p role="alert" className="text-red-800">{problem}</p>
    </form>
  );
}
