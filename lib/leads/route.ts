import type { Lead } from "./schema";

export type Vertical = "solutions" | "learning" | "scaleup" | "simulation_mastery";
const NAMES: Record<Vertical, string> = { solutions: "Mastermind Solutions", learning: "Mastermind Learning", scaleup: "Mastermind ScaleUp", simulation_mastery: "Simulation Mastery" };
const CHOICES = { Learning: "learning", ScaleUp: "scaleup", "Simulation Mastery": "simulation_mastery", "Not sure yet": "solutions" } as const;
export const LABELS: Record<string, string> = { school_year: "Year", subject: "Subject", preferred_days: "Good days", business_name: "Business", business_type: "Sells or does", module: "Module", work: "Studies or does" };

/** What a submission becomes: which practice it belongs to and which extra answers are kept. No database, no network. */
export function routeLead(lead: Lead) {
  const vertical: Vertical = lead.form === "general" ? CHOICES[lead.practice] : ({ tutoring: "learning", business: "scaleup", training: "simulation_mastery" } as const)[lead.form];
  const meta = lead.form === "tutoring" ? { school_year: lead.year, subject: lead.subject, preferred_days: lead.days }
    : lead.form === "business" ? { business_name: lead.business, business_type: lead.businessType }
    : lead.form === "training" ? { module: lead.module, work: lead.work } : {};
  return { vertical, name: lead.name, email: lead.email.toLowerCase(), phone: lead.phone ?? null, message: lead.message, source_page: lead.page, meta: Object.fromEntries(Object.entries(meta).filter(([, v]) => v)) as Record<string, string> };
}

export type SavedLead = { reference: string; vertical: Vertical; name: string; email: string | null; phone: string | null; message: string | null; source_page: string; meta: Record<string, unknown> };
/** The email for a saved enquiry. Plain text only, so nothing a visitor typed can become a link or code. */
export function emailFor(template: "owner_new_lead" | "visitor_receipt", lead: SavedLead, owner: string) {
  const name = NAMES[lead.vertical];
  if (template === "visitor_receipt") {
    if (!lead.email) return null;
    return { to: lead.email, replyTo: owner, subject: `We have your message (${lead.reference})`, text: `Hello,\n\nThank you for writing to ${name}. Your message has reached us and a person will read it and reply.\n\nYour reference is ${lead.reference}.\n\nIf you did not send this, you can ignore it.\n\n${name}` };
  }
  const extra = Object.entries(lead.meta).flatMap(([k, v]) => (LABELS[k] && typeof v === "string" ? [`${LABELS[k]}: ${v}`] : []));
  return {
    to: owner, replyTo: lead.email ?? undefined, subject: `New enquiry for ${name}: ${lead.name.replace(/\s+/g, " ").slice(0, 80)}`,
    text: [`Reference: ${lead.reference}`, `Name: ${lead.name}`, `Email: ${lead.email ?? "not given"}`, `Phone: ${lead.phone ?? "not given"}`, ...extra, `Sent from: ${lead.source_page}`, "", lead.message ?? ""].join("\n"),
  };
}
