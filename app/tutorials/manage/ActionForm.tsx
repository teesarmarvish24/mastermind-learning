"use client";

import { startTransition, useActionState, useRef } from "react";
import type { FormState } from "./actions";

/** A form that saves through a server action, then says whether it worked. */
export default function ActionForm({ action, label, quiet = false, clear = false, className, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  label: string;
  quiet?: boolean;
  /** Empty the form after saving, for forms that add something new. */
  clear?: boolean;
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
        className={`focus-ring rounded-md text-sm font-semibold disabled:opacity-60 ${quiet ? "px-2 py-2 text-navy-600 underline" : "btn-press bg-navy-800 text-white px-5 py-2.5"}`}
      >
        {busy ? "Saving…" : label}
      </button>
      <p role="status" className={`text-sm ${state.error ? "text-red-700" : "text-navy-600"}`}>
        {state.error ?? (state.saved && !quiet && !busy ? "Saved." : "")}
      </p>
    </form>
  );
}
