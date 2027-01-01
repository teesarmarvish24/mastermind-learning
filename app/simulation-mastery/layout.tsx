import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { SITES } from "@/lib/sites";

const { name } = SITES["simulation-mastery"];
export const metadata: Metadata = { title: { default: name, template: `%s | ${name}` }, openGraph: { siteName: name, type: "website", locale: "en_GB" } };

export default function Layout({ children }: { children: React.ReactNode }) { return <SiteShell site="simulation-mastery">{children}</SiteShell>; }
