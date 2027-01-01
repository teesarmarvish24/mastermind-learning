/** The plans sold on each part of the site. The database enforces them; this file only describes them. */
export const PLANS = ["free", "basic", "premium"] as const;
export type Plan = (typeof PLANS)[number];
export const PLAN_NAMES: Record<Plan, string> = { free: "Free", basic: "Basic", premium: "Premium Pro" };
export const PROGRAMMES = ["learning", "simulation", "scaleup"] as const;
export type Programme = (typeof PROGRAMMES)[number];
export const PROGRAMME_NAMES: Record<Programme, string> = { learning: "Tutorials", simulation: "Ansys training", scaleup: "ScaleUp for business" };
export const isProgramme = (v: unknown): v is Programme => PROGRAMMES.includes(v as Programme);
/** Does a person on `mine` get what needs `need`? */
export const includes = (mine: Plan, need: Plan) => PLANS.indexOf(mine) >= PLANS.indexOf(need);

/** Each feature with the lowest plan that has it. */
const STUDENT: [string, Plan][] = [
  ["See every course and its lesson list", "free"],
  ["Notes and files marked Free", "free"],
  ["Quizzes on the lessons you can open", "free"],
  ["Private notes, study planner and grade calculator", "free"],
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
  simulation: STUDENT.map(([what, plan]) => [what.replace("Private notes, study planner and grade calculator", "Private notes, beam and mesh calculators"), plan]),
  scaleup: [
    ["The ten-question diagnosis, as often as you like", "free"],
    ["A report of what to fix first", "free"],
    ["Your to-do list, shared with us", "free"],
    ["Order list: customer, price, date and stage", "basic"],
    ["Paste a customer’s message to fill in an order", "basic"],
    ["See late orders and who still owes you", "basic"],
    ["Monthly sales, on-time rate and returning customers", "premium"],
    ["Download your orders as a spreadsheet", "premium"],
    ["Written advice from ScaleUp on your results", "premium"],
  ],
};
