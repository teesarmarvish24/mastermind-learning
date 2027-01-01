import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Joined } from "@/components/scenes";
import Method from "@/components/scenes/Method";

export const metadata: Metadata = { title: "About Mastermind Solutions", description: "How two classes became one consultancy with three practices." };

export default function AboutPage() {
  return (
    <>
      <section><div className="wrap enter pt-14 pb-16 lg:pt-28 lg:pb-24"><h1 className="title-hero max-w-[18ch]">People rarely fail from lack of effort.</h1><p className="lead mt-6 max-w-[38rem]">They fail because nobody gave them a system. Mastermind Solutions exists to build that system, for students, businesses and engineers.</p></div></section>
      <section className="bg-navy-900 text-white">
        <div className="wrap section grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <div><h2 className="title-big">It started in two classes</h2><div className="mt-8 max-w-md"><Joined /></div></div>
          <div className="text-navy-100 text-lg sm:text-xl leading-relaxed space-y-5 max-w-[60ch]"><p>In one, engineering students clicked through Ansys without knowing why the answer should be trusted.</p><p>In the other, students read for hours and forgot most of it by exam day.</p><p>The same change helped both: do the real thing first, then learn the theory behind it. Those classes became Simulation Mastery and Mastermind Learning. ScaleUp now brings that method to small businesses.</p></div>
        </div>
      </section>
      <section className="bg-navy-50"><div className="wrap pt-20 pb-10"><h2 className="title-big">How we work</h2><Method /></div></section>
      <section>
        <div className="wrap section">
          <h2 className="title-big mb-8">Our three practices</h2>
          <div className="border-t border-navy-200">{[["Learning", "/learning", "Tutorials and study skills"], ["ScaleUp", "/scaleup", "Systems for growing businesses"], ["Simulation Mastery", "/simulation-mastery", "Ansys and SimScale training"]].map(([name, href, text]) => (
            <Link key={href} href={href} className="focus-ring group grid sm:grid-cols-[1fr_1fr_auto] items-center gap-x-8 py-6 border-b border-navy-200"><span className="title-mid transition-colors duration-200 group-hover:text-accent">{name}</span><span className="text-navy-700 text-lg">{text}</span><ArrowRight aria-hidden="true" className="hidden sm:block transition-transform duration-200 group-hover:translate-x-2" /></Link>
          ))}</div>
          <p className="lead mt-14 max-w-[44rem]">The founder is an engineer and teacher who ran both classes in person before either had a website.</p>
          <Link href="/contact" className="btn focus-ring mt-7">Talk to us</Link>
        </div>
      </section>
    </>
  );
}
