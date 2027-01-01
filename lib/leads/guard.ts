/** True when a browser says the request came from a page on another website. */
export function fromAnotherSite(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host !== headers.get("host"); } catch { return true; }
}

/** Vercel sets this header itself, so a visitor cannot fake it. Anywhere else it is missing and only the database limits apply. */
export const visitorAddress = (headers: Headers) => headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || null;

/** Counts tries in this server's memory. A new server starts from zero, so submit_lead in the database keeps its own limits too. */
export function createLimiter(most: number, perMs: number, maxKeys = 5000) {
  const tries = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    const recent = (tries.get(key) ?? []).filter((t) => t > now - perMs);
    if (recent.length >= most) return false;
    tries.delete(key);
    tries.set(key, [...recent, now]);
    if (tries.size > maxKeys) tries.delete(tries.keys().next().value!);
    return true;
  };
}
