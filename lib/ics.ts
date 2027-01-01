/** Calendar files that phones, Google Calendar and Outlook can open (RFC 5545). */
export type CalendarEvent = { id: string; title: string; notes?: string; url?: string } & ({ day: string } | { start: string; minutes: number });

const safe = (v: string) => v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1").replace(/[\u0000-\u0008\u000b-\u001f]/g, "");
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
/** Lines may be at most 75 bytes; longer ones carry on after a space. */
function fold(line: string) {
  const out: string[] = [];
  let part = "", size = 0;
  for (const letter of line) {
    const bytes = new TextEncoder().encode(letter).length;
    if (size + bytes > 74) { out.push(part); part = " "; size = 1; }
    part += letter;
    size += bytes;
  }
  return [...out, part].join("\r\n");
}

export function calendar(events: CalendarEvent[], now = Date.now()) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mastermind Solutions//Learning//EN", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${safe(e.id)}@mastermind-solutions`, `DTSTAMP:${stamp(now)}`);
    if ("day" in e) lines.push(`DTSTART;VALUE=DATE:${e.day.replace(/-/g, "")}`, "TRANSP:TRANSPARENT");
    else { const at = Date.parse(e.start); lines.push(`DTSTART:${stamp(at)}`, `DTEND:${stamp(at + e.minutes * 60_000)}`); }
    lines.push(`SUMMARY:${safe(e.title)}`);
    if (e.notes) lines.push(`DESCRIPTION:${safe(e.notes)}`);
    if (e.url) lines.push(`URL:${e.url}`, `LOCATION:${safe(e.url)}`);
    lines.push("END:VEVENT");
  }
  return [...lines, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
