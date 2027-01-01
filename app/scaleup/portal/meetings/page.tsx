import type { Metadata } from "next";
import ActionForm from "@/components/ActionForm";
import ClientFrame from "@/components/ClientFrame";
import Locked from "@/components/Locked";
import { isOver, MEETING, requireBusiness, type Meeting } from "@/lib/business";
import { showDay, showTime, today } from "@/lib/days";
import { bookMeeting, giveUpMeeting } from "../actions";

export const metadata: Metadata = { title: "Meetings", robots: { index: false } };
type Slot = { id: string; starts_at: string; minutes: number };
const clock = (at: string) => new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

export default async function MeetingsPage() {
  const { supabase, business } = await requireBusiness("/scaleup/portal/meetings");
  const [mine, free] = await Promise.all([supabase.from("meetings").select(MEETING).eq("business_id", business.id).order("starts_at", { ascending: false }).limit(20), supabase.rpc("list_free_slots")]);
  if (mine.error || free.error) throw new Error("Could not load the meetings", { cause: mine.error ?? free.error });
  const all = mine.data as Meeting[], coming = all.filter((m) => !isOver(m)).reverse(), booked = coming.find((m) => !m.cancelled), past = all.filter((m) => isOver(m) && !m.cancelled);
  const days = [...Map.groupBy(free.data as Slot[], (s) => today(new Date(s.starts_at)))], used = business.plan === "free" && past.length > 0;
  return (
    <ClientFrame here="/scaleup/portal/meetings" name={business.name}>
      <h1 className="title-big">Meetings</h1>
      <p className="text-lg text-navy-800 mt-3 mb-8 max-w-[40rem]">We meet online. Times are in Lagos time.</p>
      <div className="space-y-8">
        {coming.filter((m) => m.cancelled).map((m) => <p key={m.id} role="status" className="panel border-l-8 !border-l-accent">We had to cancel the meeting on <strong>{showTime(m.starts_at)}</strong>. Please choose another time.</p>)}
        {booked ? (
          <section className="on-navy rounded-xl p-6 sm:p-10"><p className="text-navy-100">Your next meeting, {booked.minutes} minutes</p><h2 className="title-big mt-1">{showTime(booked.starts_at)}</h2>{booked.topic && <p className="text-lg mt-3 break-words">{booked.topic}</p>}
            <div className="flex flex-wrap items-start gap-3 mt-7"><a href={booked.join_url} target="_blank" rel="noopener noreferrer" className="btn focus-ring">Join the meeting</a><a href={`/scaleup/portal/meetings/${booked.id}`} className="btn btn-plain focus-ring">Add to calendar</a></div>
            <details className="mt-5"><summary className="focus-ring cursor-pointer py-2 underline underline-offset-4">I can’t come</summary><div className="bg-white text-navy-950 p-5 mt-2"><p className="mb-3">This opens the time to other businesses. You can then choose another.</p><ActionForm action={giveUpMeeting} label="Give up this meeting"><input type="hidden" name="id" value={booked.id} /></ActionForm></div></details>
          </section>
        ) : used ? <section className="panel"><h2 className="title-mid mb-3">You have had your free meeting</h2><Locked plan="basic" site="scaleup">Basic has meetings all the way through, one booked at a time. You can still ask us questions here on Free.</Locked></section> : (
          <section className="panel"><h2 className="title-mid mb-5">Choose a time</h2>
            {days.length ? <ActionForm action={bookMeeting} label="Book this time" className="space-y-7">
              {days.map(([d, slots]) => <fieldset key={d}><legend className="label mb-3">{showDay(d, { weekday: "long", day: "numeric", month: "long" })}</legend><div className="flex flex-wrap gap-2.5">{slots.map((s) => <label key={s.id} className="choice tabular-nums"><input type="radio" name="slot" value={s.id} required className="sr-only" />{clock(s.starts_at)}<span className="sr-only">, {s.minutes} minutes</span></label>)}</div></fieldset>)}
              <label className="label">What should we talk about? (optional)<textarea name="about" rows={3} maxLength={500} className="field" /></label>
            </ActionForm> : <p className="text-lg">No times are open right now. Ask us for one on the Questions page.</p>}
          </section>
        )}
        {past.length > 0 && <section className="panel"><h2 className="title-small mb-2">Past meetings</h2><ul>{past.map((m) => <li key={m.id} className="py-2 break-words">{showTime(m.starts_at)}{m.topic && `, ${m.topic}`}</li>)}</ul></section>}
      </div>
    </ClientFrame>
  );
}
