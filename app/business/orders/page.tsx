import type { Metadata } from "next";
import Link from "next/link";
import BusinessNav from "@/components/BusinessNav";
import Locked from "@/components/Locked";
import { loadOrders, requireBusiness } from "@/lib/business";
import { today } from "@/lib/days";
import { isLate, type Order } from "@/lib/order-numbers";
import { includes } from "@/lib/plans";
import OrderForm from "./OrderForm";
import OrderRow from "./OrderRow";

export const metadata: Metadata = { title: "Orders | Mastermind ScaleUp", robots: { index: false } };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show = "open" } = await searchParams, { supabase, business } = await requireBusiness("/business/orders");
  const allowed = includes(business.plan, "basic"), orders = await loadOrders(supabase, business.id), now = today();
  const views: Record<string, [string, (o: Order) => boolean]> = { open: ["Open", (o) => o.stage !== "delivered" && o.stage !== "cancelled"], late: ["Late", (o) => isLate(o, now)], unpaid: ["Not paid", (o) => !o.paid && o.stage !== "cancelled"], all: ["All", () => true] };
  const view = views[show] ? show : "open";
  const list = orders.filter(views[view][1]).sort((a, b) => (view === "all" ? 0 : (a.due ?? "9999").localeCompare(b.due ?? "9999")));
  return (
    <div className="wrap py-8 lg:py-12">
      <BusinessNav here="/business/orders" />
      <h1 className="title-big mb-8">Orders</h1>
      {!allowed && <section className="panel mb-8"><Locked plan="basic" programme="scaleup">{orders.length ? "Your plan has ended, so you can read your orders but not change them." : "Keep every order in one list, with its price, date and stage. Paste a customer’s message and the order fills itself in."}</Locked></section>}
      {(allowed || orders.length > 0) && (
        <div className={`grid gap-8 items-start ${allowed ? "lg:grid-cols-[7fr_5fr]" : ""}`}>
          <section className="panel min-w-0">
            <nav aria-label="Which orders" className="flex flex-wrap gap-2 mb-4">{Object.entries(views).map(([key, [name, test]]) => <Link key={key} href={`/business/orders?show=${key}`} aria-current={view === key ? "page" : undefined} className="focus-ring inline-flex items-center min-h-11 px-4 rounded-md font-semibold aria-[current=page]:bg-navy-800 aria-[current=page]:text-white">{name} ({orders.filter(test).length})</Link>)}</nav>
            {list.length ? <ul className="divide-y divide-navy-200">{list.map((o) => <OrderRow key={o.id} order={o} late={isLate(o, now)} locked={!allowed} />)}</ul> : <p className="py-4">{orders.length ? "No orders here." : "Add your first order and it will show here."}</p>}
          </section>
          {allowed && <section className="panel"><h2 className="title-mid mb-5">New order</h2><OrderForm /></section>}
        </div>
      )}
    </div>
  );
}
