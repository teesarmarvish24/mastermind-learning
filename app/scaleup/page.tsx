import type { Metadata } from "next";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import GrowthStages from "@/components/GrowthStages";
import OrderDemo from "@/components/OrderDemo";
import Photo from "@/components/Photo";
import PlanSteps from "@/components/PlanSteps";
import Rows from "@/components/Rows";
import packing from "@/public/photos/packing-orders.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mastermind ScaleUp: growth support and systems for small businesses" },
  description: "Mastermind ScaleUp finds what limits a small business, then fixes it in five stages: diagnose, organise, automate, grow and scale.",
  alternates: { canonical: "/scaleup" },
};

const START = "/scaleup/signup?redirectedFrom=/scaleup/portal/diagnosis";
const BUILD = [
  ["Orders", "WhatsApp, Instagram and walk-in orders go into one list."],
  ["Payments", "Each transfer is joined to its order. Anything that doesn’t match is shown to you."],
  ["Scheduling", "Every job gets a day. When a day is full, the next job moves to the day after."],
  ["Customer updates", "Customers hear from you when an order is received, in progress and ready."],
];
const CHANGES = [
  ["Orders", "Spread across chats and a notebook", "One list, filled in as orders arrive"],
  ["Delivery dates", "Guessed, then missed", "Worked out from the work already booked"],
  ["“Is it ready?”", "The owner stops work to answer", "The customer is told at each stage"],
];

export default function ScaleUpPage() {
  return (
    <>
      <section className="on-navy">
        <div className="wrap pt-12 lg:pt-16 pb-16 lg:pb-24">
          <div className="enter grid lg:grid-cols-[7fr_5fr] gap-x-16 gap-y-7 items-end mb-10 lg:-mb-16">
            <h1 className="title-hero">Grow your business one step at a time</h1>
            <div className="lg:self-start"><p className="text-xl leading-relaxed text-navy-100">We find what limits your business now, fix that first, then move you to the next stage. Start with ten questions.</p><div className="flex flex-wrap gap-3 mt-7"><Link href={START} className="btn focus-ring">Diagnose my business</Link><a href="#enquire" className="btn btn-plain focus-ring">Talk to us</a></div></div>
          </div>
          <GrowthStages />
        </div>
      </section>

      <section id="build" className="wrap py-16 lg:py-24 scroll-mt-16 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16">
        <div><h2 className="title-big">What we build for you</h2><p className="text-lg text-navy-800 mt-5 max-w-[28rem]">When your business is ready to automate, we set up the software. We trace one real order first, start with the delay that costs you most, and quote before any work begins.</p></div>
        <dl className="border-t-4 border-navy-800">{BUILD.map(([name, text]) => <div key={name} className="grid sm:grid-cols-[1fr_2fr] gap-x-8 gap-y-1 py-6 border-b border-navy-300"><dt className="title-small">{name}</dt><dd className="text-lg">{text}</dd></div>)}</dl>
      </section>

      <OrderDemo />
      <Photo src={packing} alt="Two people loading boxes into a delivery van" />

      <Rows id="tools" title="Free tools for any business" text="Use them now. No account needed." items={[
        ["Delivery dates", "Enter your team and your waiting orders. You see the date you can promise a new customer.", "/scaleup/delivery-dates"],
        ["Price calculator", "Find the price that covers your materials, time, rent and profit.", "/scaleup/price"],
        ["Invoice maker", "Fill in a clean invoice and save it as a PDF to send.", "/scaleup/invoice"],
      ]} />

      <section className="wrap py-16 lg:py-24">
        <h2 className="title-big max-w-[18ch] mb-10">An account for your business</h2>
        <PlanSteps site="scaleup" />
      </section>

      <section className="wrap py-16 lg:py-24">
        <p className="font-semibold text-accent">EXAMPLE, not a real client</p>
        <h2 className="title-big mt-2 mb-8">A made-to-order clothing shop, before and after</h2>
        <div className="hidden sm:grid grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 py-3 font-semibold" aria-hidden="true"><span /><span>Before</span><span>After</span></div>
        {CHANGES.map(([what, before, after]) => (
          <div key={what} className="grid sm:grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 gap-y-1 py-5 border-t border-navy-300 text-lg">
            <h3 className="font-semibold">{what}</h3><p className="text-navy-700"><span className="sm:sr-only font-semibold">Before: </span>{before}</p><p><span className="sm:sr-only font-semibold">After: </span>{after}</p>
          </div>
        ))}
      </section>

      <Enquire kind="business" title="Tell us about your business" text="A few lines are enough. We’ll tell you what we would fix first." />
    </>
  );
}
