import { decideRequest, setEnquiry } from "@/app/admin/actions";
import ActionForm from "@/components/ActionForm";
import { showTime } from "@/lib/days";
import type { Supabase } from "@/lib/learning";
import { LABELS, type Vertical } from "@/lib/leads/route";
import { PLAN_NAMES, type Plan } from "@/lib/plans";
import type { Programme } from "@/lib/sites";

type Request = { id: string; full_name: string | null; email: string; business: string | null; programme: Programme; plan: Plan; phone: string; background: string; note: string; created_at: string };
type Enquiry = { id: string; reference: string; name: string; email: string | null; phone: string | null; message: string | null; meta: Record<string, unknown>; status: "new" | "routed" | "contacted" | "closed"; created_at: string };

export async function PlanRequests({ supabase, programme }: { supabase: Supabase; programme: Programme }) {
  const { data, error } = await supabase.rpc("list_plan_requests");
  if (error) throw new Error("Could not load the requests", { cause: error });
  const list = (data as Request[]).filter((r) => r.programme === programme);
  return (
    <section id="requests" className="panel scroll-mt-24">
      <h2 className="title-mid">Plan requests ({list.length})</h2>
      <p className="text-navy-700 mt-2">Approve a request once the person has paid. Their plan opens straight away.</p>
      <ul className="divide-y divide-navy-200 mt-3">
        {list.map((r) => (
          <li key={r.id} className="py-5">
            <p className="font-semibold text-lg break-words">{r.business ?? r.full_name ?? "No name given"}: {PLAN_NAMES[r.plan]}</p>
            <p className="text-navy-700 break-words">{[r.email, r.phone, r.background, showTime(r.created_at)].filter(Boolean).join(", ")}</p>
            {r.note && <p className="mt-2 whitespace-pre-line break-words">{r.note}</p>}
            <div className="flex flex-wrap items-start gap-4 mt-3">{([["yes", "Approve"], ["no", "Decline"]] as const).map(([value, name]) => <ActionForm key={value} action={decideRequest} label={name} quiet={value === "no"}><input type="hidden" name="request" value={r.id} /><input type="hidden" name="approve" value={value} /></ActionForm>)}</div>
          </li>
        ))}
        {!list.length && <li className="py-3">No requests are waiting.</li>}
      </ul>
    </section>
  );
}

/** Messages from the public forms of one organisation. Unanswered ones come first. */
export async function Enquiries({ supabase, vertical }: { supabase: Supabase; vertical: Vertical }) {
  const { data, error } = await supabase.rpc("list_enquiries", { which: vertical });
  if (error) throw new Error("Could not load the enquiries", { cause: error });
  const list = data as Enquiry[], isOpen = (e: Enquiry) => e.status === "new" || e.status === "routed", open = list.filter(isOpen), past = list.filter((e) => !isOpen(e));
  const row = (e: Enquiry) => (
    <li key={e.id} className="py-5">
      <p className="font-semibold text-lg break-words">{e.name}</p>
      <p className="text-navy-700 break-words">{e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your message ${e.reference}`)}`} className="focus-ring underline">{e.email}</a>}{e.phone && <>, <a href={`tel:${e.phone.replace(/[^+\d]/g, "")}`} className="focus-ring underline">{e.phone}</a></>}, {showTime(e.created_at)}, {e.reference}</p>
      {Object.entries(e.meta).some(([k]) => LABELS[k]) && <p className="text-navy-700 break-words">{Object.entries(e.meta).flatMap(([k, v]) => (LABELS[k] && typeof v === "string" ? [`${LABELS[k]}: ${v}`] : [])).join(". ")}</p>}
      <p className="mt-2 whitespace-pre-line break-words">{e.message}</p>
      <ActionForm action={setEnquiry} label={isOpen(e) ? "I have replied" : "Move back to waiting"} quiet><input type="hidden" name="enquiry" value={e.id} /><input type="hidden" name="new_status" value={isOpen(e) ? "contacted" : "new"} /></ActionForm>
    </li>
  );
  return (
    <section id="enquiries" className="panel scroll-mt-24">
      <h2 className="title-mid">Messages from the website ({open.length})</h2>
      <ul className="divide-y divide-navy-200 mt-2">{open.map(row)}{!open.length && <li className="py-3">No messages are waiting.</li>}</ul>
      {past.length > 0 && <details className="mt-4"><summary className="focus-ring cursor-pointer font-semibold py-2">Replied ({past.length})</summary><ul className="divide-y divide-navy-200">{past.map(row)}</ul></details>}
    </section>
  );
}
