"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { safeRedirect } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/client";

const SIDES = {
  learning: { base: "", home: "/dashboard", login: "Your classes, notes and quizzes are where you left them.", signup: "One free account for the tutorials and the Ansys training.", other: ["Logging in for a business?", "/business/login", "Business log in"] },
  business: { base: "/business", home: "/business", login: "Your diagnosis, orders and numbers are inside.", signup: "Free to start. Answer ten questions and see what to fix first.", other: ["Are you a student?", "/login", "Student log in"] },
} as const;
type Side = keyof typeof SIDES;
type Props = { mode: "login" | "signup"; side?: Side };

/** Says what went wrong in plain words. */
function explain(message: string) {
  if (/invalid login/i.test(message)) return "That email and password don’t match. Check both and try again.";
  if (/already (been )?registered/i.test(message)) return "There is already an account with that email. Log in instead.";
  if (/rate limit|too many/i.test(message)) return "Too many tries. Wait a few minutes, then try again.";
  if (/password/i.test(message)) return message;
  return "That did not work. Check your connection and try again.";
}

export function PasswordField({ value, onChange, isNew, label = "Password" }: { value: string; onChange: (v: string) => void; isNew: boolean; label?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor="password" className="label">{label}</label>
      <div className="relative">
        <input id="password" type={shown ? "text" : "password"} required minLength={isNew ? 8 : undefined} maxLength={72} autoComplete={isNew ? "new-password" : "current-password"} value={value} onChange={(e) => onChange(e.target.value)} className="field pr-14" />
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label="Show what I typed" className="focus-ring absolute right-1 top-1 bottom-1 w-11 grid place-items-center text-navy-800">{shown ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}</button>
      </div>
      {isNew && <p className="mt-1.5 text-navy-200">At least 8 characters.</p>}
    </div>
  );
}

function Form({ mode, side = "learning" }: Props) {
  const router = useRouter(), asked = useSearchParams().get("redirectedFrom"), part = SIDES[side], isNew = mode === "signup";
  const next = safeRedirect(asked, part.home), keep = asked ? `?redirectedFrom=${encodeURIComponent(next)}` : "";
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setProblem(""); setBusy(true);
    const auth = createClient().auth;
    const { data, error } = await (isNew
      ? auth.signUp({ email, password, options: { data: { full_name: name.trim() }, emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` } })
      : auth.signInWithPassword({ email, password })
    ).catch(() => ({ data: null, error: { message: "" } }));
    if (error) { setProblem(explain(error.message)); setBusy(false); return; }
    if (!data?.session) { setSent(true); return; }
    router.push(next); router.refresh();
  }

  if (sent) return <><h1 className="title-page">Check your email</h1><p className="text-lg mt-5 break-words">We sent a link to <strong>{email}</strong>. Open it to finish making your account.</p><p className="mt-6"><Link href={`${part.base}/login${keep}`} className="focus-ring plain-link">Go to log in</Link></p></>;
  return (
    <>
      <h1 className="title-page">{isNew ? "Create your account" : "Welcome back"}</h1>
      <p className="text-lg text-navy-100 mt-4">{isNew ? part.signup : part.login}</p>
      <form onSubmit={submit} className="space-y-5 mt-8">
        {isNew && <div><label htmlFor="name" className="label">Full name</label><input id="name" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" /></div>}
        <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
        <PasswordField value={password} onChange={setPassword} isNew={isNew} />
        {problem && <p role="alert" className="answer bg-white text-red-800 font-semibold rounded-lg px-4 py-3">{problem}</p>}
        <button disabled={busy} className="btn focus-ring w-full disabled:opacity-60">{busy ? "One moment…" : isNew ? "Create account" : "Log in"}</button>
      </form>
      <div className="mt-7 space-y-1">
        {!isNew && <p><Link href="/forgot-password" className="focus-ring plain-link inline-block py-2">I forgot my password</Link></p>}
        <p>{isNew ? "Already have an account?" : "New here?"} <Link href={`${part.base}/${isNew ? "login" : "signup"}${keep}`} className="focus-ring plain-link inline-block py-2">{isNew ? "Log in" : "Create a free account"}</Link></p>
        <p className="text-navy-200">{part.other[0]} <Link href={part.other[1]} className="focus-ring plain-link inline-block py-2 text-white">{part.other[2]}</Link></p>
      </div>
    </>
  );
}
export default function AuthForm(props: Props) { return <Suspense fallback={<h1 className="title-page">{props.mode === "login" ? "Welcome back" : "Create your account"}</h1>}><Form {...props} /></Suspense>; }
