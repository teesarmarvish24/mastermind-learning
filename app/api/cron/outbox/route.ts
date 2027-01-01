import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sendQueued } from "@/lib/leads/send";

/** Vercel calls this on a timer, with the secret, to send anything still waiting. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET, given = Buffer.from(request.headers.get("authorization") ?? ""), want = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== want.length || !timingSafeEqual(given, want)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const result = await sendQueued();
  return NextResponse.json(result, { status: result.connected ? 200 : 503 });
}
