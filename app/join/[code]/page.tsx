import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JoinButton from "./JoinButton";

export const metadata: Metadata = { title: "Accept your place | Mastermind Learning", robots: { index: false }, referrer: "no-referrer" };

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const back = `redirectedFrom=${encodeURIComponent(`/join/${code}`)}`;
  return (
    <>
      <h1 className="title-page">Accept your place</h1>
      {user ? (
        <><p className="text-lg text-navy-100 mt-4 mb-8 break-words">You&rsquo;re logged in as {user.email}.</p><JoinButton code={code} /></>
      ) : (
        <><p className="text-lg text-navy-100 mt-4 mb-8">Your tutor has invited you. Create an account with your own password, then confirm your place.</p>
          <div className="grid gap-3"><Link href={`/signup?${back}`} className="focus-ring btn">Create my account</Link><Link href={`/login?${back}`} className="focus-ring btn btn-plain">I already have an account</Link></div></>
      )}
    </>
  );
}
