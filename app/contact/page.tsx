import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Contact | Mastermind Solutions", description: "Send a message to Mastermind Learning, ScaleUp or Simulation Mastery.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <section className="wrap grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 py-12 lg:py-20">
      <div className="enter clear self-start">
        <h1 className="title-page">Contact us</h1>
        <p className="text-lg leading-relaxed mt-5 max-w-[28rem]">Choose what your message is about and we’ll pass it to the right team. You get a reference number when it is saved.</p>
        <p className="text-lg mt-6">Or write to<br /><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link">{CONTACT_EMAIL}</a></p>
      </div>
      <div className="panel"><LeadForm /></div>
    </section>
  );
}
