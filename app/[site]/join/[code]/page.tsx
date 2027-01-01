import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthShell from "@/components/AuthShell";
import { isSchool } from "@/lib/sites";
import JoinButton from "./JoinButton";

export const metadata: Metadata = { title: "Accept your place", robots: { index: false }, referrer: "no-referrer" };

export default async function JoinPage({ params }: { params: Promise<{ site: string; code: string }> }) {
  const { site, code } = await params;
  if (!isSchool(site)) notFound();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const back = `redirectedFrom=${encodeURIComponent(`/${site}/join/${code}`)}`;
  return (
    <AuthShell site={site}>
      <h1 className="title-page">Accept your place</h1>
      {user ? (
        <><p className="text-lg text-navy-100 mt-4 mb-8 break-words">You&rsquo;re logged in as {user.email}.</p><JoinButton site={site} code={code} /></>
      ) : (
        <><p className="text-lg text-navy-100 mt-4 mb-8">Your tutor has invited you. Create an account with your own password, then confirm your place.</p>
          <div className="grid gap-3"><Link href={`/${site}/signup?${back}`} className="focus-ring btn">Create my account</Link><Link href={`/${site}/login?${back}`} className="focus-ring btn btn-plain">I already have an account</Link></div></>
      )}
    </AuthShell>
  );
}
