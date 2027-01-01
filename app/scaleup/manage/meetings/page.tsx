import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import { closeTime, openTimes } from "@/app/scaleup/portal/actions";
import { loadComing, type Meeting } from "@/lib/business";
import { showTime, today } from "@/lib/days";
import { requireOwner } from "@/lib/learning";

export const metadata: Metadata = { title: "Meetings", robots: { index: false } };

export default async function ManageMeetingsPage() {
  const { supabase } = await requireOwner("/scaleup/manage/meetings");
  const [list, shops] = await Promise.all([loadComing(supabase), supabase.from("businesses").select("id, name")]);
  if (shops.error) throw new Error("Could not load the businesses", { cause: shops.error });
  const booked = list.filter((m) => m.business_id), open = list.filter((m) => !m.business_id);
  const close = (m: Meeting, label: string) => <ActionForm action={closeTime} label={label} quiet><input type="hidden" name="id" value={m.id} /></ActionForm>;
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site="scaleup" here="meetings" />
      <h1 className="title-big mb-8">Meetings</h1>
      <div className="space-y-8">
        <section className="panel"><h2 className="title-mid">Booked ({booked.length})</h2><ul className="divide-y divide-navy-200 mt-2">{booked.map((m) => <li key={m.id} className="py-4"><p className="text-lg"><strong>{showTime(m.starts_at)}</strong> with <Link href={`/scaleup/manage/${m.business_id}`} className="focus-ring plain-link">{shops.data.find((s) => s.id === m.business_id)?.name}</Link></p>{m.topic && <p className="break-words whitespace-pre-line">{m.topic}</p>}<div className="flex flex-wrap items-center gap-x-4"><a href={m.join_url} target="_blank" rel="noopener noreferrer" className="focus-ring plain-link py-2">Join</a>{close(m, "Cancel and tell them")}</div></li>)}{!booked.length && <li className="py-3">Nobody has booked a time yet.</li>}</ul></section>
        <section className="panel"><h2 className="title-mid">Open times ({open.length})</h2><p className="text-navy-700 mt-2">Businesses see these in their account and choose one.</p>
          <ul className="divide-y divide-navy-200 mt-2 mb-8">{open.map((m) => <li key={m.id} className="py-1 flex flex-wrap items-center justify-between gap-x-4"><span><strong>{showTime(m.starts_at)}</strong>, {m.minutes} minutes</span>{close(m, "Remove")}</li>)}{!open.length && <li className="py-3">No times are open. Add some below.</li>}</ul>
          <ActionForm action={openTimes} label="Open these times" done="Opened." className="grid sm:grid-cols-2 gap-5 [&>button]:justify-self-start">
            <label className="label">Day<input name="day" type="date" min={today()} required className="field" /></label><label className="label">First meeting starts (Lagos time)<input name="from" type="time" required className="field" /></label>
            <label className="label">Minutes for each<input name="minutes" type="number" min={10} max={180} defaultValue={30} required className="field" /></label><label className="label">How many, one after another<input name="count" type="number" min={1} max={12} defaultValue={1} required className="field" /></label>
            <label className="label sm:col-span-2">Meeting link (Google Meet or Zoom)<input name="join_url" type="url" required maxLength={500} placeholder="https://" className="field" /></label>
          </ActionForm>
        </section>
      </div>
    </div>
  );
}
