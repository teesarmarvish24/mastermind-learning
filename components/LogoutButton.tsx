"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const VARIANTS = {
  light:
    "rounded-md px-4 py-2 text-sm font-semibold text-navy-950 border-[1.5px] border-navy-200 hover:border-navy-400 transition-colors",
  dark: "rounded-md px-4 py-2 text-sm font-semibold text-white border-[1.5px] border-white/25 hover:border-white/50 transition-colors",
  "dark-block":
    "text-center rounded-[9px] text-white font-medium px-8 py-4 text-[15px] border-[1.5px] border-white/25 hover:border-white/50 transition-colors",
};

export default function LogoutButton({
  variant = "light",
}: {
  variant?: keyof typeof VARIANTS;
}) {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button onClick={handleLogout} className={`focus-ring btn-press ${VARIANTS[variant]}`}>
      Log out
    </button>
  );
}
