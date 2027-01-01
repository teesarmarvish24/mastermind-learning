import Image, { type StaticImageData } from "next/image";

/** Full-screen photos that slide over each other, one for each step. */
export default function Steps({ label, items }: { label: string; items: { title: string; text: string; photo: StaticImageData; alt: string; at?: string }[] }) {
  return (
    <section aria-label={label} className="on-navy relative">
      {items.map((s) => (
        <div key={s.title} className="step">
          <Image src={s.photo} alt={s.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: s.at }} />
          <div className="wrap absolute inset-x-0 bottom-12 lg:bottom-20"><h2 className="title-hero max-w-[13ch]">{s.title}</h2><p className="text-xl text-navy-100 mt-5 max-w-[32rem] leading-relaxed">{s.text}</p></div>
        </div>
      ))}
    </section>
  );
}
