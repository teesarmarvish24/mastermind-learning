"use client";

import { useState } from "react";
import { MODULES, PRACTICES, YEARS } from "@/lib/practices";

const Choices = ({ name, title, items, start }: { name: string; title: string; items: readonly string[]; start?: string }) => (
  <fieldset>
    <legend className="mb-3">{title}</legend>
    <div className="flex flex-wrap gap-2.5">
      {items.map((v) => <label key={v} className="choice"><input type="radio" name={name} value={v} required defaultChecked={v === start} className="sr-only" />{v}</label>)}
    </div>
  </fieldset>
);

/** The enquiry form. Each organisation asks what it needs to know. */
export default function LeadForm({ kind = "general" }: { kind?: "general" | "tutoring" | "business" | "training" }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [reference, setReference] = useState("");
  const [problem, setProblem] = useState("");

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("busy");
    setProblem("");
    try {
      const reply = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), form: kind, page: window.location.pathname }) });
      const answer = await reply.json().catch(() => ({}));
      if (!reply.ok) throw new Error(answer.error);
      setReference(answer.reference ?? "");
      setState("sent");
    } catch (error) {
      setState("idle");
      setProblem((error instanceof Error && error.message) || "Your message was not sent. Please try again.");
    }
  }

  if (state === "sent") return <div role="status"><p className="title-mid">Thank you. We have your message.</p><p className="text-lg mt-3">We’ll reply by email.{reference && <> Your reference is <strong>{reference}</strong>.</>}</p></div>;
  return (
    <form onSubmit={send} className="space-y-6 font-semibold">
      {kind === "general" && <Choices name="practice" title="What is it about?" items={PRACTICES} start="Not sure yet" />}
      {kind === "tutoring" && <Choices name="year" title="Which year are you in?" items={YEARS} />}
      {kind === "tutoring" && <div className="grid sm:grid-cols-2 gap-5"><label className="block">Subject (optional)<input name="subject" maxLength={120} className="field" /></label><label className="block">Days that suit you (optional)<input name="days" maxLength={120} className="field" /></label></div>}
      {kind === "training" && <><Choices name="module" title="Which module?" items={MODULES} start="Not sure yet" /><label className="block">What do you study or do? (optional)<input name="work" maxLength={120} className="field" /></label></>}
      {kind === "business" && <div className="grid sm:grid-cols-2 gap-5"><label className="block">Business name<input name="business" required maxLength={120} autoComplete="organization" className="field" /></label><label className="block">What do you sell or do?<input name="businessType" required maxLength={120} className="field" /></label></div>}
      <div className="grid sm:grid-cols-2 gap-5">
        <label className="block">Your name<input name="name" required maxLength={120} autoComplete="name" className="field" /></label>
        <label className="block">Phone or WhatsApp (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" /></label>
      </div>
      <label className="block">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></label>
      <label className="block">{{ general: "What do you need?", tutoring: "What do you need help with?", business: "What slows you down most?", training: "What do you want to be able to do?" }[kind]}<textarea name="message" required minLength={5} maxLength={4000} rows={4} className="field" /></label>
      <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button disabled={state === "busy"} className="btn btn-navy focus-ring disabled:opacity-70">{state === "busy" ? "Sending…" : "Send message"}</button>
      <p role="alert" className="text-red-800">{problem}</p>
    </form>
  );
}
