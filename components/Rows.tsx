import Link from "next/link";

/** A heading beside a plain list of names and explanations. Rows with an address become links. */
export default function Rows({ title, text, items }: { title: string; text?: string; items: readonly (readonly [name: string, text: string, href?: string])[] }) {
  const row = "grid sm:grid-cols-[15rem_1fr] gap-x-8 gap-y-1 py-5 border-t border-navy-300 text-lg";
  return (
    <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
      <div className="clear self-start"><h2 className="title-mid">{title}</h2>{text && <p className="text-lg text-navy-900 mt-3 max-w-[28rem]">{text}</p>}</div>
      <ul className="clear">
        {items.map(([name, about, href]) => (
          <li key={name}>
            {href ? (
              <Link href={href} className={`focus-ring group ${row}`}><span className="font-semibold underline underline-offset-4 decoration-navy-400 group-hover:decoration-navy-950">{name}</span><span className="text-navy-900">{about}</span></Link>
            ) : <div className={row}><h3 className="font-semibold">{name}</h3><p className="text-navy-900">{about}</p></div>}
          </li>
        ))}
      </ul>
    </section>
  );
}
