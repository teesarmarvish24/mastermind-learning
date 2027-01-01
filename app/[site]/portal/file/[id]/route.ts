import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

/** Opens a lesson file through a short-lived private address. The database decides who may see it. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const missing = new NextResponse("File not found.", { status: 404 });
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return missing;
  const supabase = await createClient();
  const { data: file } = await supabase.from("lesson_files").select("path").eq("id", id.data).maybeSingle();
  if (!file) return missing;
  // Two hours, so a video can be paused and carried on.
  const { data } = await supabase.storage.from("tutorials").createSignedUrl(file.path, 7200);
  if (!data) return missing;
  const reply = NextResponse.redirect(data.signedUrl, 307);
  reply.headers.set("Cache-Control", "private, no-store");
  return reply;
}
