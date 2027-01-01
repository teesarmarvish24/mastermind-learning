import type { Metadata } from "next";
import Link from "next/link";
import Beam from "@/components/live/Beam";
import OrderRun from "@/components/live/OrderRun";
import Plate from "@/components/live/Plate";
import TryFirst from "@/components/live/TryFirst";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = {
  title: "Mastermind Solutions: learning, business systems and engineering simulation",
  description: "One practice-first consultancy with three practices: tutoring and study skills, automation for growing businesses, and Ansys simulation training.",
};


const METHOD = [
  ["Start with the real thing", "A question you can’t answer yet", "One order, followed from message to delivery", "A part that has to carry a load"],
  ["Find where it breaks", "What you couldn’t recall", "Where it waits, or gets forgotten", "Where the stress peaks"],
  ["Fix that, then check", "Practise the gap and test again", "Automate that step and count again", "Change the design and check by hand"],
];

export default function HomePage() {
  return (
    <>
      <section className="-mt-16 bg-navy-950 text-white overflow-hidden">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-[minmax(0,10fr)_minmax(0,11fr)] items-center pt-28 pb-14 lg:pt-24 lg:pb-16 lg:min-h-[100svh]">
          <div className="px-5 sm:px-8 lg:pl-[max(2rem,calc((min(100vw,1440px)-1240px)/2+2rem))] lg:pr-0">
            <h1 className="title-hero lg:!text-[clamp(2.75rem,1.6rem+2.05vw,4rem)]">
              <a href="#learning" className="hero-line focus-ring">Better students.</a>
              <a href="#scaleup" className="hero-line focus-ring">Busier businesses.</a>
              <a href="#simulation" className="hero-line focus-ring">Engineers who can prove it.</a>
            </h1>
            <p className="text-navy-200 text-lg sm:text-xl leading-relaxed max-w-[34rem] mt-7">
              Mastermind Solutions is one consultancy with three practices. In all of them you do the real work first, and the theory comes after.
            </p>
            <a href="#enquire" className="focus-ring btn-press inline-block bg-bronze-light text-navy-950 font-bold px-8 py-4 rounded-md mt-9">Tell us what you need</a>
          </div>
          <Beam className="mt-4 lg:mt-0" />
        </div>
      </section>

      <section id="learning" className="bg-white text-navy-950 scroll-mt-16">
        <div className="wrap py-20 lg:py-32 grid lg:grid-cols-[5fr_7fr] gap-12 lg:gap-20 items-center">
          <div>
            <p className="text-bronze-dark font-semibold mb-4">Mastermind Learning</p>
            <h2 className="title-big">Study in a way that survives the exam hall.</h2>
            <p className="text-navy-700 text-lg leading-relaxed mt-6 max-w-[34rem]">
              Tutorials for enrolled students, with every lesson, file and video kept in one place. A full course on how to study is coming next.
            </p>
            <Link href="/learning" className="focus-ring big-link mt-8">See Mastermind Learning</Link>
          </div>
          <TryFirst />
        </div>
      </section>

      <section id="scaleup" className="bg-bronze text-navy-950 scroll-mt-16">
        <div className="wrap py-20 lg:py-32">
          <div className="grid lg:grid-cols-[7fr_5fr] gap-6 lg:gap-16 items-end mb-14 lg:mb-20">
            <div>
              <p className="font-semibold mb-4">Mastermind ScaleUp</p>
              <h2 className="title-big">Take on more customers without falling apart.</h2>
            </div>
            <div>
              <p className="text-lg leading-relaxed">We build the systems behind a small business: taking orders, matching payments, booking the work and keeping customers informed.</p>
              <Link href="/scaleup" className="focus-ring big-link mt-5">See Mastermind ScaleUp</Link>
            </div>
          </div>
          <OrderRun />
        </div>
      </section>

      <section id="simulation" className="bg-navy-950 text-navy-200 scroll-mt-16">
        <Plate className="[&>figcaption]:wrap" />
        <div className="wrap pt-12 pb-20 lg:pb-28 grid lg:grid-cols-[7fr_5fr] gap-6 lg:gap-16 items-end">
          <div>
            <p className="text-bronze-light font-semibold mb-4">Mastermind Simulation Mastery</p>
            <h2 className="title-big text-white">Know why the colours are where they are.</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed">Structural, fluid and advanced solid mechanics in Ansys. You learn to set the model up, and to tell when its answer is wrong.</p>
            <Link href="/simulation-mastery" className="focus-ring big-link text-white mt-5">See Simulation Mastery</Link>
          </div>
        </div>
      </section>

      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28">
          <h2 className="title-big max-w-4xl mb-12">Three practices, and the same way of working in each.</h2>
          <div className="grid lg:grid-cols-4 gap-x-8 border-t-2 border-navy-950">
            <p className="hidden lg:block py-4" /><p className="hidden lg:block py-4 font-semibold">Learning</p><p className="hidden lg:block py-4 font-semibold">ScaleUp</p><p className="hidden lg:block py-4 font-semibold">Simulation Mastery</p>
            {METHOD.map(([step, ...cells]) => (
              <div key={step} className="lg:col-span-4 grid lg:grid-cols-subgrid gap-y-3 py-7 border-t border-navy-200">
                <h3 className="font-display text-2xl font-semibold leading-tight">{step}</h3>
                {cells.map((cell, i) => (
                  <p key={cell} className="text-navy-700 text-lg leading-snug"><span className="lg:hidden font-semibold text-navy-950">{["Learning", "ScaleUp", "Simulation"][i]}: </span>{cell}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="enquire" className="bg-navy-100 text-navy-950 scroll-mt-16">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-12 lg:gap-20">
          <div>
            <h2 className="title-big">Not sure which one you need?</h2>
            <p className="text-navy-700 text-lg leading-relaxed mt-6 max-w-[30rem]">Describe the problem in your own words. We’ll point you to the right practice, or tell you if it isn’t us.</p>
          </div>
          <LeadForm />
        </div>
      </section>
    </>
  );
}
