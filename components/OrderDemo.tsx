"use client";

import { useState } from "react";
import { readOrder, replyTo } from "@/lib/order-text";

const EXAMPLES = ["Good morning, I need 3 blue shirts by Friday, deliver to Yaba", "two birthday cakes for 14 March please", "I want to order some tote bags"];

/** Write a message as a customer would, and watch it become an order. Nothing leaves the page. */
export default function OrderDemo() {
  const [text, setText] = useState(EXAMPLES[0]), [today] = useState(() => new Date());
  const order = readOrder(text, today);
  const lines = [
    ["Quantity", order.quantity?.toString()], ["Item", order.item],
    ["Needed by", order.due?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })], ["Deliver to", order.place ?? (order.missing.length ? null : "Collection")],
  ] as const;
  return (
    <section id="try" className="on-navy scroll-mt-20">
      <div className="wrap py-20 lg:py-28 grid lg:grid-cols-2 gap-12 lg:gap-20">
        <div>
          <h2 className="title-big">Turn a message <em>into an order</em></h2>
          <p className="text-xl text-navy-100 mt-5 max-w-[32rem]">Type an order the way your customers write to you. Everything here happens on this page and nothing is sent.</p>
          <label className="block mt-9 font-semibold">Customer’s message<textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={300} rows={3} className="field !text-xl" /></label>
          <div className="flex flex-wrap gap-x-6 mt-4">{EXAMPLES.map((e, i) => <button key={e} type="button" onClick={() => setText(e)} className="focus-ring plain-link py-2">Example {i + 1}</button>)}</div>
        </div>
        <div className="lg:pt-3" aria-live="polite">
          <div className="bg-white text-navy-950 rounded-xl p-6 sm:p-9">
            <h3 className="title-mid">{order.missing.length ? "Not complete yet" : "New order"}</h3>
            <dl className="mt-4">
              {lines.map(([name, value]) => (
                <div key={name} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3.5 border-t border-navy-200 text-lg"><dt className="text-navy-700">{name}</dt><dd key={value ?? ""} className={`break-words min-w-0 ${value ? "answer font-bold" : "text-accent font-semibold"}`}>{value ?? "Not given"}</dd></div>
              ))}
            </dl>
          </div>
          <div className="mt-5 ml-6 sm:ml-16 rounded-xl rounded-br-none bg-navy-800 p-6"><p className="text-navy-200 font-semibold">The reply</p><p key={replyTo(order)} className="answer text-lg mt-1">{replyTo(order)}</p></div>
        </div>
      </div>
    </section>
  );
}
