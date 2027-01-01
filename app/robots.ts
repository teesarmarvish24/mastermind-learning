import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/*/portal", "/*/manage", "/*/join", "/*/reset-password", "/learning/modules", "/admin", "/api"] }, sitemap: new URL("/sitemap.xml", SITE_URL).href };
}
