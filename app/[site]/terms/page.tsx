import type { Metadata } from "next";
import { Terms } from "@/components/Legal";
import { ORGS, type Org } from "@/lib/sites";

type Props = { params: Promise<{ site: string }> };
export const generateStaticParams = () => ORGS.map((site) => ({ site }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: "Terms", description: "The rules for using this website, its free tools and its accounts.", alternates: { canonical: `/${(await params).site}/terms` } });

export default async function Page({ params }: Props) { return <Terms site={(await params).site as Org} />; }
