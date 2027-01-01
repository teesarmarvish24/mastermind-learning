import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ActionForm from "@/app/tutorials/manage/ActionForm";
import PlanSteps from "@/components/PlanSteps";
import { isProgramme, PLAN_NAMES, PLANS, type Plan, type Programme } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";
import { askForPlan } from "../actions";

const ABOUT: Record<Programme, { title: string; text: string; background: string; back: [string, string] }> = {
  learning: { title: "Plans for the tutorials", text: "Start free and look around. Move up when you want the full lessons, recordings and live classes.", background: "Your university, course and level", back: ["/tutorials", "Go to my tutorials"] },
  simulation: { title: "Plans for the Ansys training", text: "Structures, fluids and advanced FEA, taught live and recorded. No Ansys experience is needed for the first module.", background: "Your university or company, and what you study or do", back: ["/tutorials", "Go to my training"] },
  scaleup: { title: "Plans for your business", text: "The diagnosis is free on every plan. Basic adds your order list. Premium Pro adds your numbers and our advice.", background: "How many people work in the business", back: ["/business", "Go to my business"] },
};
type Props = { params: Promise<{ programme: string }>; searchParams: Promise<{ plan?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { programme } = await params;
  return isProgramme(programme) ? { title: `${ABOUT[programme].title} | Mastermind Solutions`, description: ABOUT[programme].text, alternates: { canonical: `/plans/${programme}` } } : {};
}

export default async function PlansPage({ params, searchParams }: Props) {
  const { programme } = await params, chosen = (await searchParams).plan;
  if (!isProgramme(programme)) notFound();
  const about = ABOUT[programme], supabase = await createClient(), here = encodeURIComponent(`/plans/${programme}`);
  const { data: { user } } = await supabase.auth.getUser();
  let mine: Plan | undefined, waiting: Plan | undefined, needsBusiness = false;
  if (user) {
    const [have, asked, owner] = await Promise.all([
      programme === "scaleup" ? supabase.from("businesses").select("plan").eq("user_id", user.id).maybeSingle() : supabase.from("course_access").select("plan").eq("user_id", user.id).eq("programme", programme).maybeSingle(),
      supabase.from("plan_requests").select("plan").eq("user_id", user.id).eq("programme", programme).eq("status", "waiting").maybeSingle(),
      supabase.from("learning_members").select("role").eq("user_id", user.id).maybeSingle(),
    ]);
    const failed = have.error ?? asked.error ?? owner.error;
    if (failed) throw new Error("Could not load your plan", { cause: failed });
    needsBusiness = programme === "scaleup" && !have.data;
    mine = programme !== "scaleup" && owner.data?.role === "owner" ? "premium" : ((have.data?.plan ?? "free") as Plan);
    waiting = asked.data?.plan as Plan | undefined;
  }
  const higher = PLANS.filter((p) => p !== "free" && PLANS.indexOf(p) > PLANS.indexOf(mine ?? "free"));

  return (
    <div className="wrap py-12 lg:py-20">
      <h1 className="title-page max-w-[16ch]">{about.title}</h1>
      <p className="text-xl text-navy-800 mt-5 mb-10 max-w-[38rem]">{about.text}</p>
      <PlanSteps programme={programme} mine={needsBusiness ? undefined : mine} />
      <section id="ask" className="panel mt-12 scroll-mt-24 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <div>
          <h2 className="title-big">{higher.length ? "Ask for a plan" : "You have everything"}</h2>
          {higher.length > 0 && <p className="text-lg mt-4">We email you the price and how to pay. Your plan opens once we confirm your payment.</p>}
          {user && !needsBusiness && <p className="mt-5"><Link href={about.back[0]} className="focus-ring plain-link">{about.back[1]}</Link></p>}
        </div>
        {!user ? (
          <div className="text-lg"><p>Create a free account first, so we know whose plan to open.</p><div className="flex flex-wrap gap-3 mt-6"><Link href={`${programme === "scaleup" ? "/business" : ""}/signup?redirectedFrom=${here}`} className="btn btn-navy focus-ring">Create a free account</Link><Link href={`${programme === "scaleup" ? "/business" : ""}/login?redirectedFrom=${here}`} className="btn btn-plain focus-ring">Log in</Link></div></div>
        ) : needsBusiness ? (
          <div className="text-lg"><p>Add your business first. It takes less than a minute.</p><Link href="/business" className="btn btn-navy focus-ring mt-6">Add my business</Link></div>
        ) : waiting ? (
          <p role="status" className="text-lg">We have your request for <strong>{PLAN_NAMES[waiting]}</strong>. We’ll write to {user.email}.</p>
        ) : higher.length > 0 && (
          <ActionForm action={askForPlan} label="Send request" className="space-y-5">
            <input type="hidden" name="programme" value={programme} />
            <fieldset><legend className="label">Plan</legend><div className="flex flex-wrap gap-2 mt-2">{higher.map((p) => <label key={p} className="choice"><input type="radio" name="plan" value={p} required defaultChecked={chosen === p || higher.length === 1} className="sr-only" />{PLAN_NAMES[p]}</label>)}</div></fieldset>
            <label className="label">Phone or WhatsApp (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} className="field" /></label>
            <label className="label">{about.background}<input name="background" required maxLength={300} className="field" /></label>
            <label className="label">Anything else? If you have paid, add the payment reference (optional)<textarea name="note" rows={3} maxLength={1000} className="field" /></label>
          </ActionForm>
        )}
      </section>
    </div>
  );
}
