import type { Metadata } from "next";
import { Privacy } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy", description: "What this website stores about you, why, and how to have it removed.", alternates: { canonical: "/privacy" } };

export default function Page() { return <Privacy site="solutions" />; }
