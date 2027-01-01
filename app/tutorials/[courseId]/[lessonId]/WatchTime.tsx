"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Counts study time while this lesson is on the screen. The database decides how much each report is worth. */
export default function WatchTime({ lesson }: { lesson: string }) {
  useEffect(() => {
    const supabase = createClient();
    const report = () => { if (document.visibilityState === "visible") void supabase.rpc("add_time", { lesson }).then(() => {}, () => {}); };
    report();
    const timer = setInterval(report, 30_000);
    return () => clearInterval(timer);
  }, [lesson]);
  return null;
}
