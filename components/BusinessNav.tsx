import Link from "next/link";

const PAGES = [["/business", "Overview"], ["/business/diagnosis", "Diagnosis"], ["/business/orders", "Orders"], ["/business/numbers", "Numbers"]] as const;
/** The pages of a business account. */
export default function BusinessNav({ here }: { here: (typeof PAGES)[number][0] }) {
  return <nav aria-label="Business account" className="flex flex-wrap gap-x-4 sm:gap-x-6 mb-6">{PAGES.map(([href, name]) => <Link key={href} href={href} aria-current={href === here ? "page" : undefined} className="focus-ring inline-block py-2.5 font-semibold border-b-4 border-transparent hover:border-navy-300 aria-[current=page]:border-flame">{name}</Link>)}</nav>;
}
