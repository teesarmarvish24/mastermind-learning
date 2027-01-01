import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";

export const metadata: Metadata = { title: "Create an account | Mastermind Learning" };

export default function Page() { return <AuthShell side="learning"><AuthForm mode="signup" side="learning" /></AuthShell>; }
