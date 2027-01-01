"use client";

import { X } from "lucide-react";
import { isDay, showDay } from "@/lib/days";
import { invoiceTotal, lineTotal, type Line } from "@/lib/invoice";
import { naira } from "@/lib/pricing";
import { useSaved, useToday } from "@/lib/use-saved";

type Kept = Record<"business" | "contact" | "customer" | "number" | "date" | "due" | "pay" | "discount" | "paid", string> & { lines: Line[] };
const LINE: Line = { what: "", count: "1", each: "" };
const EMPTY: Kept = { business: "", contact: "", customer: "", number: "001", date: "", due: "", pay: "", discount: "", paid: "", lines: [LINE] };
const valid = (v: unknown): v is Kept => { const k = v as Kept; return !!k && Object.keys(EMPTY).every((key) => key === "lines" || typeof k[key as "pay"] === "string") && Array.isArray(k.lines) && k.lines.length > 0 && k.lines.every((l) => l && [l.what, l.count, l.each].every((t) => typeof t === "string")); };
const day = (v: string) => (isDay(v) ? showDay(v, { day: "numeric", month: "long", year: "numeric" }) : "");

export default function Invoice() {
  const now = useToday(), [k, save] = useSaved("invoice", EMPTY, valid), date = k.date || now, sum = invoiceTotal(k.lines, k.discount, k.paid);
  const set = (more: Partial<Kept>) => save({ ...k, ...more }), line = (i: number, more: Partial<Line>) => set({ lines: k.lines.map((l, n) => (n === i ? { ...l, ...more } : l)) });
  const box = (name: Exclude<keyof Kept, "lines">, label: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label className="label">{label}<input value={k[name]} maxLength={120} onChange={(e) => set({ [name]: e.target.value })} className="field" {...more} /></label>;
  const area = (name: "contact" | "customer" | "pay", label: string, placeholder: string) => <label className="label">{label}<textarea value={k[name]} rows={2} maxLength={400} placeholder={placeholder} onChange={(e) => set({ [name]: e.target.value })} className="field" /></label>;
  const money = { type: "number", inputMode: "decimal", min: 0, step: "any" } as const;
  return (
    <div className="grid xl:grid-cols-[1fr_1.1fr] gap-8 items-start">
      <form className="panel space-y-5 print:hidden" onSubmit={(e) => { e.preventDefault(); window.print(); }}>
        {box("business", "Your business", { required: true, autoComplete: "organization" })}{area("contact", "Your phone and address", "")}{area("customer", "Customer", "Name, phone or address")}
        <div className="grid sm:grid-cols-3 gap-4">{box("number", "Invoice number")}{box("date", "Date", { type: "date", value: date })}{box("due", "Pay before", { type: "date" })}</div>
        <fieldset><legend className="title-small mb-2">What you sold</legend><div className="space-y-4">{k.lines.map((l, i) => <div key={i} className="grid grid-cols-[4.5rem_1fr_2.75rem] sm:grid-cols-[1fr_4.5rem_8rem_2.75rem] gap-2 items-end">
          <label className="label max-sm:col-span-3"><span className={i ? "sr-only" : ""}>Item{i > 0 && ` ${i + 1}`}</span><input value={l.what} maxLength={160} required onChange={(e) => line(i, { what: e.target.value })} className="field !px-3" /></label>
          <label className="label"><span className={i ? "sr-only" : ""}>Count</span><input {...money} value={l.count} onChange={(e) => line(i, { count: e.target.value })} className="field !px-3" /></label>
          <label className="label"><span className={i ? "sr-only" : ""}>Price of one</span><input {...money} value={l.each} onChange={(e) => line(i, { each: e.target.value })} className="field !px-3" /></label>
          <button type="button" disabled={k.lines.length === 1} onClick={() => set({ lines: k.lines.filter((_, n) => n !== i) })} aria-label={`Remove item ${i + 1}`} className="focus-ring h-[3.25rem] grid place-items-center disabled:opacity-30"><X aria-hidden="true" size={20} /></button>
        </div>)}</div>{k.lines.length < 40 && <button type="button" onClick={() => set({ lines: [...k.lines, LINE] })} className="btn btn-plain focus-ring mt-4">Add an item</button>}</fieldset>
        <div className="grid sm:grid-cols-2 gap-4">{box("discount", "Discount (₦)", money)}{box("paid", "Already paid (₦)", money)}</div>
        {area("pay", "How to pay you", "Bank, account name and account number")}
        <div className="flex flex-wrap items-center gap-3"><button className="btn btn-navy focus-ring">Save as PDF or print</button><button type="button" onClick={() => set({ customer: "", lines: [LINE], discount: "", paid: "", date: "", due: "", number: /^\d+$/.test(k.number) ? String(Number(k.number) + 1).padStart(k.number.length, "0") : "" })} className="focus-ring px-3 min-h-11 underline underline-offset-4">Start the next invoice</button></div>
      </form>
      <section aria-label="Your invoice" className="bg-white border border-navy-300 p-6 sm:p-12 xl:sticky xl:top-24 print:border-0 print:p-0 print:static min-w-0">
        <div className="flex justify-between gap-6 items-start"><div className="min-w-0"><p className="title-mid break-words">{k.business || "Your business"}</p><p className="whitespace-pre-line break-words text-navy-800">{k.contact}</p></div><div className="text-right shrink-0"><h2 className="title-small">Invoice</h2><p className="tabular-nums">{k.number}</p></div></div>
        <div className="grid grid-cols-2 gap-6 mt-8"><div className="min-w-0"><p className="text-navy-700">For</p><p className="whitespace-pre-line break-words">{k.customer || "–"}</p></div><div className="text-right"><p>{day(date)}</p>{k.due && <p>Pay before {day(k.due)}</p>}</div></div>
        <table className="w-full mt-8 text-left tabular-nums"><thead><tr className="border-y-2 border-navy-800"><th scope="col" className="py-2">Item</th><th scope="col" className="py-2 px-2 text-right">Count</th><th scope="col" className="py-2 text-right">Amount</th></tr></thead><tbody>{k.lines.map((l, i) => <tr key={i} className="border-b border-navy-200 align-top"><td className="py-2.5 break-words [overflow-wrap:anywhere]">{l.what || "–"}</td><td className="py-2.5 px-2 text-right">{l.count}</td><td className="py-2.5 text-right whitespace-nowrap">{naira(lineTotal(l))}</td></tr>)}</tbody></table>
        <dl className="mt-5 ml-auto w-full max-w-[20rem] tabular-nums">{([["Discount", -sum.discount], ["Total", sum.total], ["Paid", -sum.paid]] as const).map(([name, v]) => (v || name === "Total") ? <div key={name} className="flex justify-between py-1"><dt>{name}</dt><dd>{v < 0 ? `− ${naira(-v)}` : naira(v)}</dd></div> : null)}<div className="flex justify-between py-3 mt-2 border-t-2 border-navy-800 font-bold text-xl"><dt>To pay</dt><dd>{naira(sum.due)}</dd></div></dl>
        {k.pay && <div className="mt-6"><p className="text-navy-700">Pay to</p><p className="whitespace-pre-line break-words">{k.pay}</p></div>}
      </section>
    </div>
  );
}
