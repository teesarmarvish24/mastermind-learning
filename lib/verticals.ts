/** The three practices under Mastermind Solutions, in menu order. */
export const VERTICALS = [
  { slug: "learning", label: "Learning", href: "/learning" },
  { slug: "scaleup", label: "ScaleUp", href: "/scaleup" },
  { slug: "simulation-mastery", label: "Simulation Mastery", href: "/simulation-mastery" },
] as const;

const LEARNING_PATHS = ["/learning", "/login", "/signup", "/dashboard", "/modules", "/tutorials", "/join"];

const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Which practice a page belongs to, or null for the parent's own pages. */
export function verticalForPath(path: string) {
  if (LEARNING_PATHS.some((base) => isUnder(path, base))) return VERTICALS[0];
  return VERTICALS.find((v) => isUnder(path, v.href)) ?? null;
}
