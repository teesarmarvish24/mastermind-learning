"use client";

import { useActionState } from "react";
import { join } from "./actions";

export default function JoinButton({ code }: { code: string }) {
  const [problem, submit, busy] = useActionState(join, "");
  return (
    <form action={submit}>
      <input type="hidden" name="code" value={code} />
      <button disabled={busy} className="focus-ring btn-press w-full rounded-md bg-navy-800 disabled:opacity-60 text-white font-bold py-3">
        {busy ? "Joining…" : "Join the tutorials"}
      </button>
      <p role="alert" className="text-sm text-red-700 mt-3">{problem}</p>
    </form>
  );
}
