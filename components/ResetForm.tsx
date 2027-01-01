"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordField } from "@/components/AuthForm";
import type { Org } from "@/lib/sites";
import { createClient } from "@/lib/supabase/client";

/** Opened from the link in the reset email, which logs the person in first. */
export default function ResetForm({ site }: { site: Org }) {
  const router = useRouter();
  const [password, setPassword] = useState(""), [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setProblem("");
    const { error } = await createClient().auth.updateUser({ password }).catch(() => ({ error: { message: "" } }));
    if (!error) { router.push(`/${site}/portal`); router.refresh(); return; }
    setBusy(false); setProblem(/session/i.test(error.message) ? "This link has expired or was opened on another device. Ask for a new one below." : error.message || "That did not work. Please try again.");
  }
  return (
    <>
      <h1 className="title-page">Choose a new password</h1>
      <form onSubmit={submit} className="space-y-5 mt-8">
        <PasswordField value={password} onChange={setPassword} isNew label="New password" />
        {problem && <p role="alert" className="answer bg-white text-red-800 font-semibold rounded-lg px-4 py-3">{problem}</p>}
        <button disabled={busy} className="btn focus-ring w-full disabled:opacity-60">{busy ? "One moment…" : "Save password"}</button>
      </form>
      <p className="mt-6"><Link href={`/${site}/forgot-password`} className="focus-ring plain-link inline-block py-2">Send me another link</Link></p>
    </>
  );
}
