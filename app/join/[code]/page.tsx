import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JoinButton from "./JoinButton";

export const metadata: Metadata = { title: "Join the tutorials | Mastermind Learning", robots: { index: false }, referrer: "no-referrer" };

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const back = `redirectedFrom=${encodeURIComponent(`/join/${code}`)}`;

  return (
    <div className="max-w-md mx-auto px-5 py-16 sm:py-24">
      <h1 className="font-display text-3xl font-semibold text-navy-950 mb-3">Join the tutorials</h1>
      {user ? (
        <>
          <p className="text-navy-600 mb-8 break-words">You&rsquo;re logged in as {user.email}.</p>
          <JoinButton code={code} />
        </>
      ) : (
        <>
          <p className="text-navy-600 mb-8">Your tutor has invited you to Mastermind Learning. Create an account with your own password, then confirm your place.</p>
          <Link href={`/signup?${back}`} className="focus-ring btn-press block text-center rounded-md bg-navy-800 text-white font-bold py-3">Create my account</Link>
          <Link href={`/login?${back}`} className="focus-ring block text-center text-navy-800 font-semibold underline mt-3 py-2">I already have an account</Link>
        </>
      )}
    </div>
  );
}
