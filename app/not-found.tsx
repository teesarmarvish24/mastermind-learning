import SiteShell from "@/components/SiteShell";
import { NotFoundPage } from "@/components/Trouble";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() { return <SiteShell site="solutions"><NotFoundPage /></SiteShell>; }
