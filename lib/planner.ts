import { addDays, daysBetween, weekday } from "./days";

export type Subject = { name: string; exam: string; topics: string[] };
export type Session = { subject: string; topic: string; kind: "learn" | "review"; round: number };
export type PlanDay = { day: string; sessions: Session[] };
/** Days from one meeting with a topic to the next. The gaps widen as it settles in. */
export const GAPS = [1, 3, 7, 16];
const MAX_DAYS = 366;

/**
 * A day-by-day revision plan. Each topic is learned once and then tested again after widening gaps.
 * Reviews that are due come first. New topics come from whichever subject has most left per day.
 */
export function plan(subjects: Subject[], { start, perDay, off = [] }: { start: string; perDay: number; off?: number[] }) {
  const waiting = subjects.map((s) => ({ ...s, topics: s.topics.slice() }));
  let due: { subject: string; exam: string; topic: string; round: number; on: string }[] = [];
  const days: PlanDay[] = [];
  const last = subjects.reduce((far, s) => (s.exam > far ? s.exam : far), start);
  for (let i = 0, day = start; day < last && i < MAX_DAYS; i++, day = addDays(start, i)) {
    due = due.filter((d) => d.exam > day);
    if (off.includes(weekday(day))) continue;
    const sessions: Session[] = [];
    const again = (subject: string, exam: string, topic: string, round: number) => {
      if (round < GAPS.length) due.push({ subject, exam, topic, round: round + 1, on: addDays(day, GAPS[round]) });
    };
    // Keep enough places open that every new topic is still met before its exam.
    const pace = waiting.reduce((t, s) => (s.exam > day ? t + s.topics.length / daysBetween(day, s.exam) : t), 0) * (7 / Math.max(1, 7 - off.length));
    const room = perDay - Math.min(perDay, Math.ceil(pace - 1e-9));
    for (const d of due.filter((d) => d.on <= day).sort((a, b) => a.exam.localeCompare(b.exam) || a.on.localeCompare(b.on))) {
      if (sessions.length >= room) break;
      due.splice(due.indexOf(d), 1);
      sessions.push({ subject: d.subject, topic: d.topic, kind: "review", round: d.round });
      again(d.subject, d.exam, d.topic, d.round);
    }
    while (sessions.length < perDay) {
      const open = waiting.filter((s) => s.exam > day && s.topics.length);
      if (!open.length) break;
      const next = open.reduce((a, b) => (b.topics.length / daysBetween(day, b.exam) > a.topics.length / daysBetween(day, a.exam) ? b : a));
      const topic = next.topics.shift()!;
      sessions.push({ subject: next.name, topic, kind: "learn", round: 0 });
      again(next.name, next.exam, topic, 0);
    }
    if (sessions.length) days.push({ day, sessions });
  }
  return { days, missed: waiting.flatMap((s) => s.topics.map((topic) => ({ subject: s.name, topic }))) };
}
