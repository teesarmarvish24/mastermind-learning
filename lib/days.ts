/** Calendar days as "2027-01-31" text, so no time zone can shift them. */
const DAY = 86_400_000;
const stamp = (day: string) => Date.parse(`${day}T00:00:00Z`);
export const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(stamp(v)) && new Date(stamp(v)).toISOString().startsWith(v);
export const addDays = (day: string, n: number) => new Date(stamp(day) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((stamp(to) - stamp(from)) / DAY);
/** 0 is Sunday. */
export const weekday = (day: string) => new Date(stamp(day)).getUTCDay();
export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
export const showDay = (day: string, options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) =>
  new Date(stamp(day)).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
/** A moment, in Lagos time, such as "Mon 4 Jan, 18:00". */
export const showTime = (at: string) => new Date(at).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });
