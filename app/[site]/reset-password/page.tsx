import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import ResetForm from "@/components/ResetForm";
import { ORGS, type Org } from "@/lib/sites";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };
export const generateStaticParams = () => ORGS.map((site) => ({ site }));

export default async function Page({ params }: { params: Promise<{ site: string }> }) {
  const site = (await params).site as Org;
  return <AuthShell site={site}><ResetForm site={site} /></AuthShell>;
}
