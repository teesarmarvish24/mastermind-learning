"use client";

import { useActionState } from "react";
import { join } from "./actions";

export default function JoinButton({ code }: { code: string }) {
  const [problem, submit, busy] = useActionState(join, "");
  return (
    <form action={submit}>
      <input type="hidden" name="code" value={code} />
      <button disabled={busy} className="focus-ring btn w-full disabled:opacity-60">
        {busy ? "Joining…" : "Accept my place"}
      </button>
      {problem && <p role="alert" className="answer bg-white text-red-800 font-semibold rounded-lg px-4 py-3 mt-3">{problem}</p>}
    </form>
  );
}
