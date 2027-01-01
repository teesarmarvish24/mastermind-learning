"use client";

import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPage() {
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [result, setResult] = useState<"" | "sent" | "failed">("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setResult("");
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` }).catch(() => ({ error: true }));
    setBusy(false); setResult(error ? "failed" : "sent");
  }
  return (
    <AuthShell>
      <h1 className="title-page">Reset your password</h1>
      {result === "sent" ? <p role="status" className="text-lg mt-5 break-words">If {email} has an account, a reset link is on its way. Open it on this device.</p> : (
        <form onSubmit={submit} className="space-y-5 mt-8">
          <div><label htmlFor="email" className="label">Your email</label><input id="email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
          {result === "failed" && <p role="alert" className="answer bg-white text-red-800 font-semibold rounded-lg px-4 py-3">The link could not be sent. Wait a few minutes and try again, or write to us from the contact page.</p>}
          <button disabled={busy} className="btn focus-ring w-full disabled:opacity-60">{busy ? "One moment…" : "Send me a link"}</button>
        </form>
      )}
    </AuthShell>
  );
}
