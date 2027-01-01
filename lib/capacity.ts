import { addDays } from "./days";

export type Workshop = { people: number; hoursPerDay: number; daysPerWeek: number; hoursPerJob: number; waiting: number; newPerWeek: number; spare: number };

/** How many jobs a week the team can finish, and the date it can honestly promise. `spare` is the share of time kept for surprises. */
export function capacity(w: Workshop, today: string) {
  const hours = w.people * w.hoursPerDay * w.daysPerWeek * (1 - w.spare);
  const perWeek = hours / w.hoursPerJob;
  // A new order waits for everything ahead of it, then takes its own share of time.
  const weeks = (w.waiting + 1) / perWeek;
  const days = Math.ceil(weeks * 7);
  return {
    perWeek,
    days,
    promise: days <= 3650 ? addDays(today, days) : null,
    load: w.newPerWeek / perWeek,
    /** Jobs added to the queue each week when more come in than go out. */
    growth: Math.max(0, w.newPerWeek - perWeek),
    clearedInWeeks: w.newPerWeek < perWeek ? w.waiting / (perWeek - w.newPerWeek) : null,
    peopleNeeded: Math.ceil((w.newPerWeek * w.hoursPerJob) / (w.hoursPerDay * w.daysPerWeek * (1 - w.spare)) - 1e-9),
  };
}
