import { z } from "zod";
import { calendar } from "@/lib/ics";
import { createClient } from "@/lib/supabase/server";

/** One class as a calendar file. The database decides who may see it. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id);
  const supabase = await createClient();
  const { data } = id.success ? await supabase.from("live_classes").select("id, title, starts_at, minutes, join_url").eq("id", id.data).eq("cancelled", false).maybeSingle() : { data: null };
  if (!data) return new Response("Class not found.", { status: 404 });
  return new Response(calendar([{ id: data.id, title: data.title, start: data.starts_at, minutes: data.minutes, url: data.join_url }]), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="class.ics"', "Cache-Control": "private, no-store" },
  });
}
