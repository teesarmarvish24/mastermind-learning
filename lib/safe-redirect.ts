const BASE = "https://site.invalid";

/** Returns a path on this site, or the fallback. Anything that could leave the site is refused. */
export function safeRedirect(target: string | null | undefined, fallback = "/dashboard"): string {
  if (!target || !target.startsWith("/")) return fallback;
  try {
    const url = new URL(target, BASE);
    // "/.//evil.example" stays on BASE but normalises to a "//evil.example" path.
    if (url.origin !== BASE || url.pathname.startsWith("//")) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
