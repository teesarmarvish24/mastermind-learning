/** The three practices under Mastermind Solutions, in menu order. */
export const VERTICALS = [
  { slug: "learning", label: "Learning", href: "/learning" },
  { slug: "scaleup", label: "ScaleUp", href: "/scaleup" },
  { slug: "simulation-mastery", label: "Simulation Mastery", href: "/simulation-mastery" },
] as const;

const LEARNING_PATHS = ["/learning", "/login", "/signup", "/dashboard", "/modules", "/tutorials", "/join", "/plans/learning"];

/** The business account belongs to ScaleUp. */
const SCALEUP_PATHS = ["/business", "/plans/scaleup"];
const SIMULATION_PATHS = ["/plans/simulation"];

const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Which practice a page belongs to, or null for the parent's own pages. */
export function verticalForPath(path: string) {
  if (LEARNING_PATHS.some((base) => isUnder(path, base))) return VERTICALS[0];
  if (SCALEUP_PATHS.some((base) => isUnder(path, base))) return VERTICALS[1];
  if (SIMULATION_PATHS.some((base) => isUnder(path, base))) return VERTICALS[2];
  return VERTICALS.find((v) => isUnder(path, v.href)) ?? null;
}
