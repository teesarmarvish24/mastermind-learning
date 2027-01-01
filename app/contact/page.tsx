import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Contact Mastermind Solutions", description: "Tell us what you need and we’ll point you to the right practice." };

export default function ContactPage() {
  return (
    <section className="-mt-16 grid lg:grid-cols-[5fr_7fr] lg:min-h-screen">
      <div className="bg-navy-950 text-white px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))] lg:pr-12 pt-32 pb-14 lg:pt-44">
        <h1 className="title-hero">Tell us what you need.</h1>
        <p className="text-navy-200 text-lg leading-relaxed mt-6 max-w-[28rem]">Use your own words. If you’re not sure which practice fits, say so and we’ll work it out.</p>
        <p className="mt-10 text-navy-200">Prefer email?<br /><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring big-link text-white break-all">{CONTACT_EMAIL}</a></p>
      </div>
      <div className="bg-navy-100 text-navy-950 px-5 sm:px-8 lg:px-16 pt-14 pb-20 lg:pt-44"><div className="max-w-2xl"><LeadForm /></div></div>
    </section>
  );
}
