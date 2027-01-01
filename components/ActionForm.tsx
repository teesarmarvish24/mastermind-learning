"use client";

import { startTransition, useActionState, useRef } from "react";
import type { FormState } from "@/lib/form";

/** A form that saves through a server action, then says whether it worked. */
export default function ActionForm({ action, label, quiet = false, clear = false, done = "Saved.", className, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  label: string;
  quiet?: boolean;
  /** Empty the form after saving, for forms that add something new. */
  clear?: boolean;
  /** What to say once it has saved. */
  done?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [state, submit, busy] = useActionState(async (before: FormState, sent: FormData) => {
    const after = await action(before, sent);
    if (after.saved && clear) form.current?.reset();
    return after;
  }, {});
  return (
    <form
      ref={form}
      className={className}
      onSubmit={(e) => {
        // Submitting this way keeps what was typed when something needs correcting.
        e.preventDefault();
        const sent = new FormData(e.currentTarget);
        startTransition(() => submit(sent));
      }}
    >
      {children}
      <button
        disabled={busy}
        className={`focus-ring font-semibold disabled:opacity-60 ${quiet ? "min-h-11 px-2 py-2 text-navy-700 underline" : "btn btn-navy"}`}
      >
        {busy ? "Saving…" : label}
      </button>
      <p role="status" className={`text-sm ${state.error ? "text-red-700" : "text-navy-600"}`}>
        {state.error ?? (state.saved && !quiet && !busy ? done : "")}
      </p>
    </form>
  );
}
