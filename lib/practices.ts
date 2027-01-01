export const PRACTICES = ["Learning", "ScaleUp", "Simulation Mastery", "Not sure yet"] as const;
/** EXAMPLE list until the owner says which years are taught. */
export const YEARS = ["Junior secondary", "Senior secondary", "100 level", "200 level", "300 level", "400 level", "500 level", "Other"] as const;

const DETAILS = [["phone", "Phone"], ["year", "Year"], ["business", "Business"], ["businessType", "Sells or does"]] as const;
/** Everything a visitor sent, as one readable message. Until the leads table exists, this is how the extra answers are kept. */
export function enquiryText(body: Record<string, unknown>) {
  const practice = PRACTICES.find((p) => p === body.practice);
  const extra = DETAILS.flatMap(([key, label]) => { const v = body[key]; return typeof v === "string" && v.trim() ? [`${label}: ${v.trim().slice(0, 120)}`] : []; });
  return [practice && `[${practice}]`, ...extra, String(body.message).trim()].filter(Boolean).join("\n");
}
