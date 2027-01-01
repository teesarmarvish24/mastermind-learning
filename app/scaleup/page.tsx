import type { Metadata } from "next";
import Enquire from "@/components/Enquire";
import PageHero from "@/components/PageHero";
import Rows from "@/components/Rows";
import OrderDemo from "@/components/OrderDemo";
import Photo from "@/components/Photo";
import packing from "@/public/photos/packing-orders.jpg";

export const metadata: Metadata = {
  title: "Order, payment and delivery systems for small businesses | Mastermind ScaleUp",
  description: "Mastermind ScaleUp sets up order, payment, scheduling and customer-messaging systems for small and mid-size businesses.",
  alternates: { canonical: "/scaleup" },
};

const CHANGES = [
  ["Orders", "Spread across chats and a notebook", "One list, filled in as orders arrive"],
  ["Delivery dates", "Guessed, then missed", "Worked out from the work already booked"],
  ["“Is it ready?”", "The owner stops work to answer", "The customer is told at each stage"],
];

export default function ScaleUpPage() {
  return (
    <>
      <PageHero stage="stairs" title={<>Every order recorded, paid and <em>delivered on time</em></>} text="We set up the software a small business needs to record orders, match payments, plan the work and keep customers informed.">
        <a href="#enquire" className="btn focus-ring">Tell us about your business</a><a href="#try" className="btn btn-plain focus-ring">Try an order</a>
      </PageHero>

      <OrderDemo />

      <Rows title="What we set up" items={[
        ["Orders", "WhatsApp, Instagram and walk-in orders go into one list."],
        ["Payments", "Each transfer is joined to its order. Anything that doesn’t match is shown to you."],
        ["Scheduling", "Every job gets a day. When a day is full, the next job moves to the day after."],
        ["Customer updates", "Customers hear from you when an order is received, in progress and ready."],
      ]} />

      <Photo src={packing} alt="Two people loading boxes into a delivery van" />

      <Rows title="Free tools" text="Use them now. No account needed." items={[
        ["Business check", "Eight questions about orders, money, delivery and customers. You see what to fix first and how to start.", "/scaleup/check"],
        ["Delivery date calculator", "Enter your team and your waiting orders. You see the date you can promise a new customer.", "/scaleup/delivery-dates"],
      ]} />

      <Rows title="How a project runs" text="There is no fixed price list. We quote after the first step." items={[
        ["1. Follow one order", "We trace a real order from the first message to delivery and write down every delay."],
        ["2. Build the first part", "We start with the delay that costs you most and try it on real orders."],
        ["3. Open it slowly", "A few customers first, then everyone. Your old way stays ready until you trust the new one."],
        ["4. Review", "We count late orders, reply times and returning customers, then choose what to do next."],
      ]} />

      <section className="wrap py-14 lg:py-20">
        <div className="panel">
          <p className="font-semibold text-accent">EXAMPLE, not a real client</p>
          <h2 className="title-big mt-2 mb-8">A made-to-order clothing shop, before and after</h2>
          <div className="hidden sm:grid grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 py-3 font-semibold" aria-hidden="true"><span /><span>Before</span><span>After</span></div>
          {CHANGES.map(([what, before, after]) => (
            <div key={what} className="grid sm:grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 gap-y-1 py-5 border-t border-navy-200 text-lg">
              <h3 className="font-semibold">{what}</h3><p className="text-navy-700"><span className="sm:sr-only font-semibold">Before: </span>{before}</p><p><span className="sm:sr-only font-semibold">After: </span>{after}</p>
            </div>
          ))}
        </div>
      </section>

      <Enquire kind="business" title="Tell us about your business" text="A few lines are enough. We’ll tell you what we would fix first.">
        <p className="text-navy-800 mt-6 max-w-[28rem]">This form is a small example of our work. When you press send, your message is saved, given a reference number and sorted for the right team.</p>
      </Enquire>
    </>
  );
}
