import type { ActName } from "./stage/run";
import Stage from "./stage/Stage";

/** The opening of a main page: large words on navy, and the symbol from that part’s logo in 3D. `object` replaces the symbol. */
export default function PageHero({ title, text, stage, object, children }: { title: React.ReactNode; text: string; stage?: ActName; object?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="on-navy relative overflow-hidden">
      <div aria-hidden="true" className="glow absolute inset-0" />
      <div className="wrap relative grid lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] items-center gap-x-6 lg:min-h-[calc(100svh-5rem)] pt-12 pb-10 lg:py-10">
        <div className="enter relative z-10">
          <h1 className="title-hero">{title}</h1>
          <p className="text-xl leading-relaxed text-navy-100 mt-7 max-w-[32rem]">{text}</p>
          {children && <div className="flex flex-wrap gap-3 mt-9">{children}</div>}
        </div>
        {object ?? (stage && <Stage name={stage} className="h-[21rem] sm:h-[28rem] lg:h-[calc(100svh-8rem)] lg:max-h-[50rem] lg:-mr-[calc((100vw-min(100vw,1320px))/2)] mt-4 lg:mt-0" />)}
      </div>
    </section>
  );
}
