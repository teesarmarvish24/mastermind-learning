import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";
import { ORGS, type Org } from "@/lib/sites";

export const metadata: Metadata = { title: "Create an account" };
export const generateStaticParams = () => ORGS.map((site) => ({ site }));

export default async function Page({ params }: { params: Promise<{ site: string }> }) {
  const site = (await params).site as Org;
  return <AuthShell site={site}><AuthForm site={site} mode="signup" /></AuthShell>;
}
