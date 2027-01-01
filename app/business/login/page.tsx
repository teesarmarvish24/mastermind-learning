import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Business log in | Mastermind ScaleUp" };

export default function Page() { return <AuthShell side="business"><AuthForm mode="login" side="business" /></AuthShell>; }
