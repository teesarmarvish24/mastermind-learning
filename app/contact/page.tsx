import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { Routing } from "@/components/scenes";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Contact Mastermind Solutions", description: "Tell us what you need and we’ll send it to the right team." };

export default function ContactPage() {
  return (
    <section>
      <div className="wrap grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20 pt-10 pb-20 lg:py-20">
        <div className="enter"><h1 className="title-hero">Tell us what you need.</h1><p className="lead mt-5 max-w-[30rem]">One message is enough. We’ll send it to the right team and reply by email.</p><Routing className="mt-10 max-w-md" /><p className="mt-8 text-navy-700">You can also write to<br /><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring underline font-semibold text-navy-950">{CONTACT_EMAIL}</a></p></div>
        <LeadForm />
      </div>
    </section>
  );
}
