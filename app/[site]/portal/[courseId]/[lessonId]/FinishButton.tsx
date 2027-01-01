"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { setFinished } from "../../actions";

export default function FinishButton({ lesson, done }: { lesson: string; done: boolean }) {
  const [busy, start] = useTransition();
  const [problem, setProblem] = useState("");
  return (
    <div>
      <button type="button" disabled={busy} aria-pressed={done} className={`btn focus-ring disabled:opacity-60 ${done ? "btn-plain" : "btn-navy"}`}
        onClick={() => start(async () => { const r = await setFinished(lesson, !done).catch(() => ({ error: "That could not be saved. Please try again." })); setProblem(r.error ?? ""); })}>
        {done && <Check aria-hidden="true" size={18} />}{busy ? "Saving…" : done ? "Finished" : "Mark as finished"}
      </button>
      <p role="alert" className="text-red-800 mt-2">{problem}</p>
    </div>
  );
}
