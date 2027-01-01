import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import ForgotForm from "@/components/ForgotForm";
import { ORGS, type Org } from "@/lib/sites";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
export const generateStaticParams = () => ORGS.map((site) => ({ site }));

export default async function Page({ params }: { params: Promise<{ site: string }> }) {
  const site = (await params).site as Org;
  return <AuthShell site={site}><ForgotForm site={site} /></AuthShell>;
}
