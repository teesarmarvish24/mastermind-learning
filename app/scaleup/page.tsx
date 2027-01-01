import type { Metadata } from "next";
import OrderRun from "@/components/live/OrderRun";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = {
  title: "ScaleUp: automation for growing businesses | Mastermind Solutions",
  description: "Mastermind ScaleUp builds order, payment, scheduling and customer-messaging systems for small and mid-size businesses.",
};

const JOBS = [
  ["Orders come in from everywhere", "WhatsApp, Instagram, calls and walk-ins go into one list, so none is missed."],
  ["You check payments by hand", "Transfers are matched to the order they belong to, and the odd ones are flagged."],
  ["Nobody knows what is due today", "Each order books its own place in the week, based on how long the work takes."],
  ["Customers keep asking “is it ready?”", "They hear from you at each stage, before they have to ask."],
  ["Past customers go quiet", "People who bought before get a message when there is a real reason to come back."],
];
const STEPS = [
  ["We follow one real order", "From first message to delivery, writing down every wait and every retyped detail."],
  ["We fix the worst step first", "You use it on live orders while the rest is being built, so you know early if it helps."],
  ["We open it gradually", "A few customers, then everyone. The old way stays available until the new one has earned trust."],
  ["We count, then go again", "Missed orders, reply time and repeat customers, before and after."],
];

export default function ScaleUpPage() {
  return (
    <>
      <section className="bg-bronze text-navy-950">
        <div className="wrap pt-16 pb-20 lg:pt-24 lg:pb-28">
          <p className="font-semibold mb-5">Mastermind ScaleUp</p>
          <h1 className="title-hero max-w-[18ch]">
            We build the systems that let a small business take on more customers without falling apart.
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed max-w-2xl mt-8 mb-16 lg:mb-20">See one working. Send the order below and watch what the owner no longer has to do.</p>
          <OrderRun />
        </div>
      </section>

      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28">
          <h2 className="title-big max-w-3xl mb-12">Which of these is your week?</h2>
          <dl className="border-t-2 border-navy-950">
            {JOBS.map(([problem, fix]) => (
              <div key={problem} className="grid lg:grid-cols-2 gap-x-16 gap-y-2 py-7 border-b border-navy-200">
                <dt className="font-display text-2xl sm:text-3xl font-semibold leading-tight">{problem}</dt>
                <dd className="text-navy-700 text-lg leading-relaxed">{fix}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-navy-950 text-white">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-12 lg:gap-20">
          <h2 className="title-big lg:sticky lg:top-28 self-start">How we work with you.</h2>
          <ol>
            {STEPS.map(([name, text]) => (
              <li key={name} className="py-7 border-t border-navy-700">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-bronze-light">{name}</h3>
                <p className="text-navy-200 text-lg leading-relaxed mt-2 max-w-xl">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="enquire" className="bg-navy-100 text-navy-950 scroll-mt-16">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-12 lg:gap-20">
          <div>
            <h2 className="title-big">Tell us where it gets stuck.</h2>
            <p className="text-navy-700 text-lg leading-relaxed mt-6 max-w-[30rem]">One paragraph is enough to start. Say what you sell and what keeps going wrong.</p>
          </div>
          <LeadForm practice="ScaleUp" />
        </div>
      </section>
    </>
  );
}
