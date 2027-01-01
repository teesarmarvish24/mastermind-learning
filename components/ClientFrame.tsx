import Link from "next/link";

const PAGES = [["Overview", "/scaleup/portal"], ["Diagnosis", "/scaleup/portal/diagnosis"], ["Questions", "/scaleup/portal/questions"], ["Meetings", "/scaleup/portal/meetings"]] as const;
/** A ScaleUp account: the pages down the side like the tabs of a ledger, the work beside them. */
export default function ClientFrame({ here, name, children }: { here: (typeof PAGES)[number][1]; name: string; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] min-h-[calc(100svh-5rem)]">
      <aside className="on-navy border-t border-white/15 lg:pt-10 lg:pb-10">
        <p className="hidden lg:block px-8 pb-6 title-small break-words">{name}</p>
        <nav aria-label="Your account" className="grid grid-cols-4 lg:block">{PAGES.map(([label, href]) => <Link key={href} href={href} aria-current={href === here ? "page" : undefined} className="focus-ring block max-lg:text-center text-[0.85rem] sm:text-base lg:px-8 py-3.5 font-semibold text-navy-200 hover:text-white border-flame max-lg:aria-[current=page]:border-b-4 lg:aria-[current=page]:border-l-8 lg:aria-[current=page]:pl-6 aria-[current=page]:text-white aria-[current=page]:bg-white/10">{label}</Link>)}</nav>
      </aside>
      <div className="px-5 sm:px-8 xl:px-12 py-8 lg:py-10 min-w-0 max-w-[72rem]">{children}</div>
    </div>
  );
}
