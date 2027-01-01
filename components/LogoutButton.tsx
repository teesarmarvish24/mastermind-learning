"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Logs out and goes back to the home page of the organisation you were in. */
export default function LogoutButton({ home }: { home: string }) {
  const router = useRouter();
  async function leave() {
    await createClient().auth.signOut();
    router.push(home);
    router.refresh();
  }
  return <button type="button" onClick={leave} className="btn btn-plain focus-ring lg:!min-h-11 lg:!px-5">Log out</button>;
}
