import type { Metadata } from "next";
import BusinessNav from "@/components/BusinessNav";
import Locked from "@/components/Locked";
import { loadOrders, requireBusiness } from "@/lib/business";
import { showDay, today } from "@/lib/days";
import { naira, numbers } from "@/lib/order-numbers";
import { includes } from "@/lib/plans";

export const metadata: Metadata = { title: "Numbers | Mastermind ScaleUp", robots: { index: false } };

export default async function NumbersPage() {
  const { supabase, business } = await requireBusiness("/business/numbers"), allowed = includes(business.plan, "premium");
  const orders = allowed ? await loadOrders(supabase, business.id) : [], n = numbers(orders, today());
  return (
    <div className="wrap py-8 lg:py-12">
      <BusinessNav here="/business/numbers" />
      <h1 className="title-big mb-8">Numbers</h1>
      {!allowed ? <section className="panel"><Locked plan="premium" programme="scaleup">See your sales for each month, how often you deliver on time, and which customers come back. You can also download your orders as a spreadsheet.</Locked></section>
        : !orders.length ? <section className="panel"><p className="text-lg">Your numbers appear once you have added orders.</p></section> : (
        <>
          <dl className="panel grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 mb-8">
            {([["Received", naira(n.paid)], ["Still owed", naira(n.owed)], ["Delivered on time", n.onTime === null ? "No data yet" : `${n.onTime}%`], ["Customers who came back", `${n.returning} of ${n.customers}`]] as const).map(([name, v]) => <div key={name} className="min-w-0"><dt className="text-navy-700">{name}</dt><dd className="title-mid mt-1 break-words">{v}</dd></div>)}
          </dl>
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <section className="panel"><h2 className="title-mid mb-4">By month</h2><table className="w-full text-left"><thead><tr className="text-navy-700"><th scope="col" className="py-2 font-semibold">Month</th><th scope="col" className="py-2 font-semibold text-right">Orders</th><th scope="col" className="py-2 font-semibold text-right">Sales</th></tr></thead><tbody>{n.months.map((m) => <tr key={m.month} className="border-t border-navy-200"><th scope="row" className="py-3 font-normal">{showDay(`${m.month}-01`, { month: "short", year: "numeric" })}</th><td className="py-3 text-right tabular-nums">{m.orders}</td><td className="py-3 text-right tabular-nums">{naira(m.sales)}</td></tr>)}</tbody></table></section>
            <section className="panel"><h2 className="title-mid mb-4">Most ordered</h2><ol className="divide-y divide-navy-200">{n.top.map(([item, count]) => <li key={item} className="py-3 flex justify-between gap-6"><span className="break-words min-w-0 first-letter:uppercase">{item}</span><span className="tabular-nums">{count}</span></li>)}</ol><a href="/business/export" className="btn btn-navy focus-ring mt-6">Download my orders</a></section>
          </div>
          <p className="text-navy-700 mt-6">Cancelled orders are left out. “Delivered on time” counts delivered orders that had a due date. Your latest 1,000 orders are included.</p>
        </>
      )}
    </div>
  );
}
