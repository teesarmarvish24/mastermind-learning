import type { Metadata } from "next";
import { ViewTransition } from "react";
import LeadForm from "@/components/LeadForm";
import OrderRun from "@/components/live/OrderRun";
import Magnetic from "@/components/motion/Magnetic";
import Story from "@/components/motion/Story";
import { Intake, Orders, Payment, Schedule, Stuck, Untangle, Updates } from "@/components/scenes";

export const metadata: Metadata = {
  title: "ScaleUp: automation for growing businesses | Mastermind Solutions",
  description: "Mastermind ScaleUp builds order, payment, scheduling and customer-messaging systems for small and mid-size businesses.",
};

const JOBS = [
  ["Fewer missed orders", "WhatsApp, Instagram and walk-in orders go into one list.", Intake, "lg:col-span-7"],
  ["Payments that match", "Each transfer is joined to its order. Odd ones are flagged for you.", Payment, "lg:col-span-5"],
  ["A week you can keep", "Every job gets a day. When a day is full, the next job moves on.", Schedule, "lg:col-span-5"],
  ["Customers who come back", "They hear from you at every stage, and again when there is a reason to return.", Updates, "lg:col-span-7"],
] as const;
const CHANGES = [
  ["Orders", "Spread across chats and a notebook", "One list, written down by itself"],
  ["Delivery dates", "Guessed, then missed", "Worked out from the week’s workload"],
  ["“Is it ready?”", "The owner stops work to answer", "The customer is told at each stage"],
];

export default function ScaleUpPage() {
  return (
    <>
      <section className="bg-[#F6E6D6]">
        <div className="wrap grid lg:grid-cols-2 gap-10 lg:gap-16 items-center pt-10 pb-16 lg:py-20">
          <div className="enter">
            <p className="tag">Mastermind ScaleUp</p>
            <h1 className="title-hero">More customers, less chaos.</h1>
            <p className="lead mt-5 max-w-[34rem]">We build the systems that let a small business take on more customers without falling apart.</p>
            <div className="mt-8"><Magnetic><a href="#enquire" className="btn focus-ring">Tell us about your business</a></Magnetic></div>
          </div>
          <ViewTransition name="picture-scaleup" share="morph" default="none"><div><Orders className="w-full" /></div></ViewTransition>
        </div>
      </section>

      <section>
        <div className="wrap section">
          <h2 className="title-big max-w-[24ch] mb-10 lg:mb-14">What we build for you</h2>
          <div className="grid lg:grid-cols-12 gap-5">
            {JOBS.map(([name, text, Picture, span]) => (
              <div key={name} className={`card rise bg-navy-50 ${span}`}><div className="p-5 sm:p-8 pb-0 w-full max-w-[520px] mx-auto"><Picture /></div><div className="p-6 sm:p-8 mt-auto"><h3 className="title-mid">{name}</h3><p className="text-navy-700 text-lg mt-1.5">{text}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-900 text-white">
        <div className="wrap section"><h2 className="title-big max-w-[24ch]">Try it: send an order at midnight</h2><p className="text-navy-100 text-lg mt-4 mb-12 max-w-[40rem]">Press the button and watch what the owner no longer has to do.</p><OrderRun /></div>
      </section>

      <section>
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20">
          <div className="lg:sticky lg:top-28 self-start"><h2 className="title-big">How we work with you</h2><p className="lead mt-4 max-w-[28rem]">You see results on real orders early, before the whole system is finished.</p></div>
          <Story steps={[
            ["Find the problem", "We follow one real order from first message to delivery and write down every delay."],
            ["Prove people want it", "While we build, we test that new customers are really coming."],
            ["Open it slowly", "A few customers first, then everyone. The old way stays ready until you trust the new one."],
            ["Review and grow", "We count missed orders, reply times and returning customers, then fix the next problem."],
          ]} />
        </div>
      </section>

      <section className="bg-navy-50">
        <div className="wrap section">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center"><div><p className="tag">EXAMPLE, not a real client</p><h2 className="title-big">A made-to-order fashion shop, before and after</h2></div><Untangle /></div>
          <div className="mt-10 border-t-2 border-navy-950">
            <div className="hidden sm:grid grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 py-3 border-b border-navy-200 font-semibold"><span /><span className="text-navy-600">Before</span><span className="text-accent">After</span></div>
            {CHANGES.map(([what, before, after]) => (
              <div key={what} className="rise grid sm:grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 gap-y-2 py-6 border-b border-navy-200 text-lg">
                <h3 className="title-small">{what}</h3><p className="text-navy-600"><span className="sm:hidden font-semibold">Before: </span>{before}</p><p className="font-semibold"><span className="sm:hidden">After: </span>{after}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-16">
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20">
          <div><h2 className="title-big">Where does your business get stuck?</h2><p className="lead mt-4 max-w-[30rem]">A few lines are enough. We’ll read them and tell you what we would fix first.</p><Stuck className="mt-10 max-w-md" /></div>
          <LeadForm kind="business" />
        </div>
      </section>
    </>
  );
}
