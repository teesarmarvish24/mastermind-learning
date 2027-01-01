import "server-only";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { emailFor, type SavedLead } from "./route";

const MAX_TRIES = 4, BATCH = 20;

/**
 * Sends the emails that are waiting. An email is marked sent only when Resend accepts it.
 * Until the keys are set, everything stays queued and this says so.
 */
export async function sendQueued(): Promise<{ connected: false } | { connected: true; sent: number; failed: number }> {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, RESEND_API_KEY: mailKey, OWNER_NOTIFY_EMAIL: owner, MAIL_FROM: from } = process.env;
  if (!url || !key || !mailKey || !owner || !from) return { connected: false };
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const mail = new Resend(mailKey);
  const { data: waiting, error } = await db.from("notifications_outbox")
    .select("id, attempts, payload, leads(reference, vertical, name, email, phone, message, source_page, meta)")
    .eq("status", "queued").eq("channel", "email").order("created_at").limit(BATCH);
  if (error) throw new Error("Could not read the queue");

  let sent = 0, failed = 0;
  for (const item of waiting) {
    // Counting the try first also claims it: a second sender finds the number changed and moves on.
    const { data: claimed } = await db.from("notifications_outbox").update({ attempts: item.attempts + 1 }).eq("id", item.id).eq("attempts", item.attempts).eq("status", "queued").select("id");
    if (!claimed?.length) continue;
    const template = item.payload?.template === "visitor_receipt" ? "visitor_receipt" : "owner_new_lead";
    const email = emailFor(template, item.leads as unknown as SavedLead, owner);
    // The same key on every try stops Resend from delivering one email twice.
    const result = email ? await mail.emails.send({ from, ...email }, { idempotencyKey: item.id }) : { error: { message: "No address to send to" } };
    if (result.error) {
      failed++;
      const last = item.attempts + 1 >= MAX_TRIES || !email;
      await db.from("notifications_outbox").update({ status: last ? "failed" : "queued", last_error: result.error.message.slice(0, 500) }).eq("id", item.id);
    } else {
      sent++;
      await db.from("notifications_outbox").update({ status: "sent", sent_at: new Date().toISOString(), last_error: null }).eq("id", item.id);
    }
  }
  return { connected: true, sent, failed };
}
