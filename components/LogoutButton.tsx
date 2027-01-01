"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  async function leave() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }
  return <button type="button" onClick={leave} className="btn btn-plain focus-ring lg:!min-h-11 lg:!px-5">Log out</button>;
}
