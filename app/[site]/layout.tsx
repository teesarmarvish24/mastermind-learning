import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import { isOrg, SITES } from "@/lib/sites";

type Props = { params: Promise<{ site: string }>; children: React.ReactNode };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await params;
  return isOrg(site) ? { title: { default: SITES[site].name, template: `%s | ${SITES[site].name}` } } : {};
}

/** Pages every organisation has: log-in, plans, and the account and tutor pages of the two that teach. */
export default async function Layout({ params, children }: Props) {
  const { site } = await params;
  if (!isOrg(site)) notFound();
  return <SiteShell site={site}>{children}</SiteShell>;
}
