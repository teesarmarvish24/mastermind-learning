export const PRACTICES = ["Learning", "ScaleUp", "Simulation Mastery", "Not sure yet"] as const;
export type Practice = (typeof PRACTICES)[number];
