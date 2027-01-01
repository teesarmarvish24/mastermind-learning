import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import Logo from "@/components/Logo";
import LogoutButton from "@/components/LogoutButton";
import { Enquiries } from "@/components/Waiting";
import { requireOwner } from "@/lib/learning";
import { mailIsConnected } from "@/lib/leads/send";
import { ORGS } from "@/lib/sites";

type Count = { area: string; requests: number; questions: number; enquiries: number };

/** Where the owner changes between organisations, and reads messages that were not for one of them. */
export default async function AdminPage() {
  const { supabase } = await requireOwner("/admin");
  const { data, error } = await supabase.rpc("admin_counts");
  if (error) throw new Error("Could not count what is waiting", { cause: error });
  const counts = data as Count[];
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site="solutions" />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8"><h1 className="title-big">Everything you run</h1><LogoutButton home="/" /></div>
      <ul className="grid md:grid-cols-3 gap-4 mb-8">
        {ORGS.map((site) => {
          const c = counts.find((x) => x.area === site.replace("-", "_"))!, lines = [[c.requests, "plan request", "plan requests"], [c.questions, "question", "questions"], [c.enquiries, "website message", "website messages"]] as const, some = lines.filter(([n]) => n);
          return <li key={site} data-tint={site} className="on-navy relative rounded-xl p-6 flex flex-col"><Logo name={site} className="w-40 h-auto mb-6" />{some.length ? <ul className="text-lg space-y-1 mb-6">{some.map(([n, one, many]) => <li key={one}><strong className="text-flame">{n}</strong> {n === 1 ? one : many}</li>)}</ul> : <p className="text-lg text-navy-100 mb-6">Nothing is waiting.</p>}<p className="mt-auto"><Link href={`/${site}/manage`} className="btn focus-ring after:absolute after:inset-0">Open</Link></p></li>;
        })}
      </ul>
      <p className="panel mb-8">{mailIsConnected() ? "Email is connected. You and your clients are told when something happens." : <><strong>Email is not connected.</strong> Everything is saved here, and no email goes out until the mail settings are added. The steps are in the README.</>}</p>
      <Enquiries supabase={supabase} vertical="solutions" />
    </div>
  );
}
