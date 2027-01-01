import type { Metadata } from "next";
import { Privacy } from "@/components/Legal";
import { ORGS, type Org } from "@/lib/sites";

type Props = { params: Promise<{ site: string }> };
export const generateStaticParams = () => ORGS.map((site) => ({ site }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: "Privacy", description: "What this website stores about you, why, and how to have it removed.", alternates: { canonical: `/${(await params).site}/privacy` } });

export default async function Page({ params }: Props) { return <Privacy site={(await params).site as Org} />; }
