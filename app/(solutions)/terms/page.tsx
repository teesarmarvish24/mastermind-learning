import type { Metadata } from "next";
import { Terms } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms", description: "The rules for using this website, its free tools and its accounts.", alternates: { canonical: "/terms" } };

export default function Page() { return <Terms site="solutions" />; }
