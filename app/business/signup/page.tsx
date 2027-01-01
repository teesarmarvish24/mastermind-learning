import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Create a business account | Mastermind ScaleUp" };

export default function Page() { return <AuthShell side="business"><AuthForm mode="signup" side="business" /></AuthShell>; }
