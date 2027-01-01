import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Mastermind Solutions",
  description: "How a simulation class and a study-skills class became one practice-first consultancy.",
};

export default function AboutPage() {
  return (
    <>
      <section className="-mt-16 bg-navy-950 text-white">
        <div className="wrap pt-36 pb-20 lg:pt-52 lg:pb-32">
          <h1 className="title-hero max-w-[20ch]">Most people don’t fail from lack of effort. They fail from lack of a system.</h1>
        </div>
      </section>
      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <h2 className="title-big">It began in two classrooms.</h2>
          <div className="text-navy-700 text-xl leading-relaxed space-y-6 max-w-[62ch]">
            <p>In one, engineering students were clicking through Ansys without knowing why a result should be trusted.</p>
            <p>In the other, students were studying for hours and still forgetting most of it by exam day.</p>
            <p>The fix was the same in both: do the real thing first, see where it breaks, and learn the theory that explains it. Those classes became Simulation Mastery and Mastermind Learning.</p>
            <p>Small businesses have the same problem. The owner works all day, and orders still get lost. ScaleUp brings the same approach to how a business runs.</p>
          </div>
        </div>
      </section>
      <nav aria-label="Our practices" className="bg-bronze text-navy-950">
        <div className="wrap py-12 lg:py-16">
          {[["Learning", "/learning", "Tutorials and study skills"], ["ScaleUp", "/scaleup", "Systems for growing businesses"], ["Simulation Mastery", "/simulation-mastery", "Ansys training for engineers"]].map(([name, href, text]) => (
            <Link key={href} href={href} className="focus-ring group flex flex-wrap items-baseline justify-between gap-x-8 py-6 border-b border-navy-950/40 last:border-0">
              <span className="title-big transition-transform duration-200 group-hover:translate-x-3">{name}</span><span className="text-lg">{text}</span>
            </Link>
          ))}
        </div>
      </nav>
      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <h2 className="title-big">Taught by the person who built it.</h2>
          <div className="text-navy-700 text-xl leading-relaxed max-w-[62ch]">
            <p>The founder is an engineer and educator who ran both classes in person before either had a website.</p>
            <Link href="/contact" className="focus-ring big-link text-navy-950 mt-6">Send a message</Link>
          </div>
        </div>
      </section>
    </>
  );
}
