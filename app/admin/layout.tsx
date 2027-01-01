import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";

export const metadata: Metadata = { title: "Everything you run", robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <SiteShell site="solutions">{children}</SiteShell>; }
