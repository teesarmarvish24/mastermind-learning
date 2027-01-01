import { z } from "zod";
import { calendar } from "@/lib/ics";
import { createClient } from "@/lib/supabase/server";

/** One meeting as a calendar file. The database shows it only to the business that booked it, and the owner. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id), supabase = await createClient();
  const { data } = id.success ? await supabase.from("meetings").select("id, starts_at, minutes, join_url").eq("id", id.data).eq("cancelled", false).maybeSingle() : { data: null };
  if (!data) return new Response("Meeting not found.", { status: 404 });
  return new Response(calendar([{ id: data.id, title: "Meeting with Mastermind ScaleUp", start: data.starts_at, minutes: data.minutes, url: data.join_url }]), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="meeting.ics"', "Cache-Control": "private, no-store" },
  });
}
