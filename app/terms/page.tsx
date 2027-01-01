import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms | Mastermind Solutions", description: "What this website is for, and the rules for using it, its free tools and its accounts.", alternates: { canonical: "/terms" } };

const PARTS: [string, string][] = [
  ["What this site is", "Mastermind Solutions runs Mastermind Learning, Mastermind ScaleUp and Mastermind Simulation Mastery. This site explains what each one does, gives you some free tools, and holds student and business accounts."],
  ["Your account", "Use your real name and keep your password to yourself. One account is for one person or one business."],
  ["Lessons and files", "Lessons, recordings, notes and assessments are for the student whose account opened them. Please don’t copy, sell or share them."],
  ["Plans and payment", "No payment is taken on this site. When you ask for a plan, we tell you the price first. Your plan opens after we confirm your payment."],
  ["The free tools", "The calculators and checks give estimates to help you learn and plan. Don’t use them as the only check for real engineering work, or for an important decision."],
  ["Fair use", "Don’t try to open other people’s accounts, send junk messages or disturb the site. We may close an account that does."],
];

export default function TermsPage() {
  return (
    <div className="wrap py-12 lg:py-20">
      <h1 className="title-page">Terms</h1>
      <div className="panel mt-8 max-w-[52rem] space-y-9">
        {PARTS.map(([title, text]) => <section key={title}><h2 className="title-small">{title}</h2><p className="text-lg leading-relaxed mt-2">{text}</p></section>)}
        <p className="text-lg">Questions? <Link href="/contact" className="focus-ring plain-link">Write to us</Link>. See also how we handle <Link href="/privacy" className="focus-ring plain-link">your details</Link>.</p>
      </div>
    </div>
  );
}
