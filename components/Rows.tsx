import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** A heading beside a list of names and explanations. Rows with an address become links. */
export default function Rows({ id, title, text, items }: { id?: string; title: string; text?: string; items: readonly (readonly [name: string, text: string, href?: string])[] }) {
  const inner = (name: React.ReactNode, about: string, go?: boolean) => <span className="grid sm:grid-cols-[2fr_3fr_1.5rem] gap-x-8 gap-y-1.5 items-baseline">{name}<span className="text-lg text-navy-900 leading-relaxed">{about}</span>{go && <ArrowRight aria-hidden="true" className="hidden sm:block self-center text-accent" />}</span>;
  return (
    <section id={id} className="wrap py-16 lg:py-24 scroll-mt-16">
      <div className="lg:flex items-end justify-between gap-10 mb-8 lg:mb-12"><h2 className="title-big max-w-[18ch]">{title}</h2>{text && <p className="text-lg text-navy-800 mt-3 max-w-[30rem]">{text}</p>}</div>
      <ul>
        {items.map(([name, about, href]) => (
          <li key={name} className="relative">
            <span aria-hidden="true" className="stretch absolute inset-x-0 top-0 h-px bg-navy-400" />
            {href ? <Link href={href} className="focus-ring row-link py-6 lg:py-7">{inner(<span className="title-small lg:text-3xl">{name}</span>, about, true)}</Link> : <div className="py-6 lg:py-7">{inner(<h3 className="title-small lg:text-3xl">{name}</h3>, about)}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}
