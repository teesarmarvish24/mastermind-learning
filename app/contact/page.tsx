import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import Stage from "@/components/stage/Stage";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Contact | Mastermind Solutions", description: "Send a message to Mastermind Learning, ScaleUp or Simulation Mastery.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <div className="on-navy relative overflow-hidden"><div aria-hidden="true" className="glow absolute inset-0" /><Stage name="mark" className="!absolute hidden lg:block left-0 bottom-0 w-[42vw] h-[55vh]" />
    <section className="wrap relative grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 py-12 lg:py-20 lg:min-h-[calc(100svh-5rem)]">
      <div className="enter self-start">
        <h1 className="title-hero">Contact <em>us</em></h1>
        <p className="text-xl leading-relaxed mt-6 max-w-[28rem]">Choose what your message is about and we’ll pass it to the right team. You get a reference number when it is saved.</p>
        {CONTACT_EMAIL && <p className="text-lg mt-6">Or write to<br /><a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link">{CONTACT_EMAIL}</a></p>}
      </div>
      <div className="panel text-navy-950"><LeadForm /></div>
    </section></div>
  );
}
