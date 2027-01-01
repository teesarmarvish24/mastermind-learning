import type { Programme } from "./sites";

/** The plans each organisation sells. The database enforces them; this file only describes them. */
export const PLANS = ["free", "basic", "premium"] as const;
export type Plan = (typeof PLANS)[number];
export const PLAN_NAMES: Record<Plan, string> = { free: "Free", basic: "Basic", premium: "Premium Pro" };
/** Does a person on `mine` get what needs `need`? */
export const includes = (mine: Plan, need: Plan) => PLANS.indexOf(mine) >= PLANS.indexOf(need);

/** Each feature with the lowest plan that has it. */
const STUDENT: [string, Plan][] = [
  ["See every course and its lesson list", "free"],
  ["Notes and files marked Free", "free"],
  ["Quizzes on the lessons you can open", "free"],
  ["Your own notes, study planner, flashcards and grades", "free"],
  ["Full lessons and their recordings", "basic"],
  ["Live classes and the timetable", "basic"],
  ["Ask your tutor under any lesson", "basic"],
  ["Assessments marked by your tutor", "basic"],
  ["Premium Pro lessons and their videos", "premium"],
  ["Premium Pro files and materials", "premium"],
  ["Premium Pro live classes", "premium"],
  ["Premium Pro assessments", "premium"],
];
export const FEATURES: Record<Programme, [string, Plan][]> = {
  learning: STUDENT,
  simulation: STUDENT.map(([what, plan]) => [what.replace("Your own notes, study planner, flashcards and grades", "Your own notes, and the beam and mesh calculators"), plan]),
  scaleup: [
    ["The ten-question diagnosis, as often as you like", "free"],
    ["A report of what to fix first", "free"],
    ["Your growth stage, with its checklist", "free"],
    ["Write to us from your account, and get a reply there", "free"],
    ["One online meeting with us", "free"],
    ["Meetings all the way through, one booked at a time", "basic"],
    ["A written plan from us after each diagnosis", "premium"],
  ],
};
