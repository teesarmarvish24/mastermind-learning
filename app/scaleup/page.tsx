import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ScaleUp — Automation for Growing Businesses | Mastermind Solutions",
  description:
    "Mastermind ScaleUp builds order, scheduling and customer-messaging systems for small and mid-size businesses. The full site is being built now.",
};

export default function ScaleUpPage() {
  return (
    <section className="-mt-16 bg-navy-950 text-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-40 pb-28 sm:pt-48 sm:pb-36">
        <p className="text-navy-200 font-semibold text-sm mb-5">Mastermind ScaleUp</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight max-w-3xl mb-6">
          We build the systems that let a small business take on more customers without falling apart.
        </h1>
        <p className="text-navy-200 text-lg leading-relaxed max-w-2xl mb-10">
          We&rsquo;re building this page now. If you already know what is slowing your business down,
          send us a message.
        </p>
        <Link
          href="/contact"
          className="focus-ring btn-press inline-block rounded-md bg-white text-navy-950 font-bold px-7 py-3.5"
        >
          Send us a message
        </Link>
      </div>
    </section>
  );
}
