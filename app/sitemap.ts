import type { MetadataRoute } from "next";
import { PLACES } from "@/lib/find";
import { SITE_URL } from "@/lib/site-config";

/** Every public page in the search list, once. Pages inside an account are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = new Set(["/", ...PLACES.map((p) => p.href.split("#")[0]).filter((p) => !p.includes("/portal"))]);
  return [...pages].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
