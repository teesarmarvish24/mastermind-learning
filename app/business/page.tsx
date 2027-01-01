import type { Metadata } from "next";
import Link from "next/link";
import { saveBusiness } from "@/app/business/actions";
import ActionForm from "@/app/tutorials/manage/ActionForm";
import BusinessNav from "@/components/BusinessNav";
import Locked from "@/components/Locked";
import Tasks, { type Task } from "@/components/Tasks";
import { businessVisitor, loadOrders, type Diagnosis } from "@/lib/business";
import { showTime, today } from "@/lib/days";
import { diagnose } from "@/lib/diagnosis";
import { naira, numbers } from "@/lib/order-numbers";
import { includes, PLAN_NAMES } from "@/lib/plans";

export const metadata: Metadata = { title: "My business | Mastermind ScaleUp", robots: { index: false } };
const details = (name = "", sells = "") => <><label className="label">Business name<input name="name" required maxLength={120} defaultValue={name} autoComplete="organization" className="field" /></label><label className="label">What do you sell or do?<input name="sells" required maxLength={200} defaultValue={sells} className="field" /></label></>;

export default async function BusinessPage() {
  const { supabase, business, owner } = await businessVisitor("/business");
  const manage = owner && <Link href="/business/manage" className="focus-ring btn btn-plain">All businesses</Link>;
  if (!business) return (
    <div className="max-w-[44rem] mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <h1 className="title-page">Add your business</h1><p className="text-lg text-navy-800 mt-4 mb-8">Then answer ten questions to see what to fix first. Both are free.</p>
      <div className="panel"><ActionForm action={saveBusiness} label="Continue" className="space-y-5">{details()}</ActionForm></div>{manage && <p className="mt-6">{manage}</p>}
    </div>
  );
  const basic = includes(business.plan, "basic"), premium = includes(business.plan, "premium");
  const [checks, tasks, advice, orders] = await Promise.all([
    supabase.from("business_diagnoses").select("id, answers, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(1),
    supabase.from("business_tasks").select("id, title, done").eq("business_id", business.id).order("created_at").limit(200),
    premium ? supabase.from("business_advice").select("id, body, created_at").eq("business_id", business.id).order("created_at", { ascending: false }).limit(20) : { data: [], error: null },
    basic ? loadOrders(supabase, business.id) : [],
  ]);
  const failed = checks.error ?? tasks.error ?? advice.error;
  if (failed) throw new Error("Could not load the business", { cause: failed });
  const latest = checks.data?.[0] as Diagnosis | undefined, result = latest && diagnose(latest.answers), n = numbers(orders, today());

  return (
    <div className="wrap py-8 lg:py-12">
      <BusinessNav here="/business" />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8"><div className="min-w-0"><h1 className="title-big break-words">{business.name}</h1><p className="text-lg mt-2">Plan: <strong>{PLAN_NAMES[business.plan]}</strong>{!premium && <Link href="/plans/scaleup" className="focus-ring plain-link ml-4 inline-block py-2">See plans</Link>}</p></div>{manage}</div>
      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="space-y-8 min-w-0">
          <section className="on-navy rounded-xl p-6 sm:p-10">
            {result && latest ? <><p className="text-navy-100">Your last diagnosis, {showTime(latest.created_at)}</p><h2 className="title-big mt-2">What limits you: <em>{result.limit.name.toLowerCase()}</em></h2>{result.first[0] && <p className="text-lg mt-4">Fix first: {result.first[0].area.toLowerCase()}.</p>}<div className="flex flex-wrap gap-3 mt-7"><Link href={`/business/diagnosis/${latest.id}`} className="btn focus-ring">Read the report</Link><Link href="/business/diagnosis" className="btn btn-plain focus-ring">Do it again</Link></div></>
              : <><h2 className="title-big">Find what holds your business back</h2><p className="text-lg text-navy-100 mt-4 max-w-[34rem]">Ten questions about your customers, money, work and people. You get a report straight away.</p><Link href="/business/diagnosis" className="btn focus-ring mt-7">Start the diagnosis</Link></>}
          </section>
          <section className="panel"><h2 className="title-mid mb-5">To do</h2><Tasks tasks={tasks.data as Task[]} business={business.id} /></section>
        </div>
        <div className="space-y-8 min-w-0">
          <section className="panel"><h2 className="title-mid mb-5">Orders</h2>
            {basic ? <><dl className="grid grid-cols-2 gap-5">{[["Open", n.open], ["Late", n.late], ["Owed to you", naira(n.owed)], ["Not paid", n.owing]].map(([name, v]) => <div key={name}><dt className="text-navy-700">{name}</dt><dd className="title-mid break-words">{v}</dd></div>)}</dl><Link href="/business/orders" className="btn btn-navy focus-ring mt-6">Open my orders</Link></> : <Locked plan="basic" programme="scaleup">Keep every order in one list, with its price, date and stage. You see what is late and who still owes you.</Locked>}
          </section>
          <section className="panel"><h2 className="title-mid mb-5">Advice from ScaleUp</h2>
            {premium ? advice.data?.length ? <ul className="divide-y divide-navy-200">{advice.data.map((a) => <li key={a.id} className="py-4 first:pt-0"><p className="text-sm text-navy-700">{showTime(a.created_at)}</p><p className="text-lg whitespace-pre-line break-words mt-1">{a.body}</p></li>)}</ul> : <p>Our advice will appear here after your next diagnosis.</p> : <Locked plan="premium" programme="scaleup">We read your diagnosis and write down what we would do next.</Locked>}
          </section>
          <details className="panel"><summary className="focus-ring cursor-pointer font-semibold py-1">Change the business name or description</summary><ActionForm action={saveBusiness} label="Save" className="space-y-5 mt-5">{details(business.name, business.sells)}</ActionForm></details>
        </div>
      </div>
    </div>
  );
}
