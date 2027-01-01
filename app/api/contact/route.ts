import { after, NextResponse } from "next/server";
import { createLimiter, fromAnotherSite, visitorAddress } from "@/lib/leads/guard";
import { routeLead } from "@/lib/leads/route";
import { leadSchema } from "@/lib/leads/schema";
import { sendQueued } from "@/lib/leads/send";
import { createClient } from "@/lib/supabase/server";

const MAX_BYTES = 20_000;
// Ten an hour rather than five: many phones in Nigeria share one network address.
const allowed = createLimiter(10, 3_600_000);
const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Every enquiry form on the site posts here. */
export async function POST(request: Request) {
  if (fromAnotherSite(request.headers)) return refuse("Please send your message from our website.", 403);
  const address = visitorAddress(request.headers);
  if (address && !allowed(address)) return refuse("We have had several messages from you in the last hour. Please try again later.", 429);
  // Asking for JSON means another website cannot post here with a plain form.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return refuse("Your message could not be read. Please try again.", 415);
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return refuse("Your message is too long.", 413);
  const text = await request.text();
  if (text.length > MAX_BYTES) return refuse("Your message is too long.", 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return refuse("Your message could not be read. Please try again.", 400); }
  const input = leadSchema.safeParse(body);
  if (!input.success) return refuse(input.error.issues[0].code === "unrecognized_keys" || input.error.issues[0].path[0] === "website" ? "Your message could not be read. Please try again." : input.error.issues[0].message, 400);

  const lead = routeLead(input.data);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_lead", {
    p_vertical: lead.vertical, p_name: lead.name, p_email: lead.email, p_phone: lead.phone, p_message: lead.message, p_meta: lead.meta, p_source_page: lead.source_page,
  });
  if (error?.message === "too_many") return refuse("We have had several messages from you in the last hour. Please try again later.", 429);
  if (error) {
    console.error("Enquiry not saved:", error.code);
    return refuse("Your message was not saved. Please try again.", 500);
  }
  after(() => sendQueued().catch((e) => console.error("Sending failed:", e instanceof Error ? e.message : "unknown")));
  return NextResponse.json({ reference: data });
}
