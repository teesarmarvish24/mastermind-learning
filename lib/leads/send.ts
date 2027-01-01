import "server-only";
import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createTransport } from "nodemailer";
import { SITE_URL } from "../site-config";
import { noticeEmail, type Notice } from "./notices";
import { emailFor, type SavedLead } from "./route";

const MAX_TRIES = 4, BATCH = 20, STALE = 2 * 86_400_000;

/** The keys, or null while any is missing. Gmail needs an app password, not the normal one. */
function settings() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, MAIL_USER: user, MAIL_PASSWORD: pass, MAIL_HOST: host, OWNER_NOTIFY_EMAIL: owner } = process.env;
  return url && key && user && pass ? { url, key, user, pass: pass.replace(/\s/g, ""), host: host || "smtp.gmail.com", owner: owner || user } : null;
}
export const mailIsConnected = () => settings() !== null;

/**
 * Sends the emails that are waiting. An email is marked sent only when the mail server accepts it.
 * Until the keys are set, everything stays queued and this says so.
 */
export async function sendQueued(): Promise<{ connected: false } | { connected: true; sent: number; failed: number }> {
  const keys = settings();
  if (!keys) return { connected: false };
  const db = createClient(keys.url, keys.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: waiting, error } = await db.from("notifications_outbox")
    .select("id, attempts, payload, user_id, lead_id, created_at, leads(reference, vertical, name, email, phone, message, source_page, meta)")
    .eq("status", "queued").eq("channel", "email").order("created_at").limit(BATCH);
  if (error) throw new Error("Could not read the queue");
  if (!waiting.length) return { connected: true, sent: 0, failed: 0 };

  const mail = createTransport({ host: keys.host, port: 465, secure: true, auth: { user: keys.user, pass: keys.pass }, connectionTimeout: 10_000, socketTimeout: 20_000 });
  /** Who it goes to and what it says, or null when there is nobody to send it to. */
  async function write(item: NonNullable<typeof waiting>[number]) {
    if (item.lead_id) {
      const made = emailFor(item.payload?.template === "visitor_receipt" ? "visitor_receipt" : "owner_new_lead", item.leads as unknown as SavedLead, keys!.owner);
      return made && { name: "Mastermind Solutions", ...made };
    }
    const made = noticeEmail(item.payload as Notice, SITE_URL);
    const to = item.user_id ? (await db.auth.admin.getUserById(item.user_id)).data.user?.email : keys!.owner;
    return made && to ? { to, replyTo: keys!.owner, ...made } : null;
  }

  let sent = 0, failed = 0;
  for (const item of waiting) {
    // Counting the try first also claims it: a second sender finds the number changed and moves on.
    const { data: claimed } = await db.from("notifications_outbox").update({ attempts: item.attempts + 1 }).eq("id", item.id).eq("attempts", item.attempts).eq("status", "queued").select("id");
    if (!claimed?.length) continue;
    const late = !item.lead_id && Date.now() - Date.parse(item.created_at) > STALE;
    let problem = late ? "Too old to be useful" : "", email: Awaited<ReturnType<typeof write>> = null;
    if (!late) {
      try {
        email = await write(item);
        if (!email) problem = "No address to send to";
        else await mail.sendMail({ from: { name: email.name, address: keys.user }, to: email.to, replyTo: email.replyTo, subject: email.subject, text: email.text, messageId: `<${item.id}@mastermind>` });
      } catch (e) { problem = e instanceof Error ? e.message : "Unknown"; }
    }
    if (problem) {
      failed++;
      await db.from("notifications_outbox").update({ status: !email || item.attempts + 1 >= MAX_TRIES ? "failed" : "queued", last_error: problem.slice(0, 500) }).eq("id", item.id);
    } else {
      sent++;
      await db.from("notifications_outbox").update({ status: "sent", sent_at: new Date().toISOString(), last_error: null }).eq("id", item.id);
    }
  }
  mail.close();
  return { connected: true, sent, failed };
}

/** Sends what is waiting once the visitor has their answer, so nobody waits for an email server. */
export const sendSoon = () => after(() => sendQueued().catch((e) => console.error("Sending failed:", e instanceof Error ? e.message : "unknown")));
