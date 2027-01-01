import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

const PAGES = ["/", "/learning", "/learning/planner", "/learning/grades", "/scaleup", "/scaleup/check", "/scaleup/delivery-dates", "/simulation-mastery", "/simulation-mastery/beam", "/simulation-mastery/first-layer", "/plans/learning", "/plans/simulation", "/plans/scaleup", "/about", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
