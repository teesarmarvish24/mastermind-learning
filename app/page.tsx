import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import Flow from "@/components/live/Flow";
import LeadForm from "@/components/LeadForm";
import Magnetic from "@/components/motion/Magnetic";
import { Memory, Orders, Routing } from "@/components/scenes";
import HeroStage from "@/components/scenes/HeroStage";
import Method from "@/components/scenes/Method";

export const metadata: Metadata = {
  title: "Mastermind Solutions: learning, business systems and engineering simulation",
  description: "We teach students how to learn, build systems that help businesses grow, and train engineers in simulation.",
};

const More = ({ children }: { children: string }) => <span className="more">{children}<ArrowRight size={20} aria-hidden="true" /></span>;

export default function HomePage() {
  return (
    <>
      <section><HeroStage /></section>

      <section className="bg-navy-50">
        <div className="wrap section">
          <h2 className="title-big max-w-[20ch] mb-10 lg:mb-14">Which one do you need?</h2>
          <div className="grid lg:grid-cols-12 gap-5">
            <Link id="learning" href="/learning" className="card rise lg:col-span-7 bg-white border border-navy-200">
              <ViewTransition name="picture-learning" share="morph" default="none"><div className="p-5 sm:p-8 pb-0"><Memory className="h-[230px] sm:h-[330px]" /></div></ViewTransition>
              <div className="p-6 sm:p-8"><h3 className="title-mid">Mastermind Learning</h3><p className="text-navy-700 text-lg mt-2 max-w-[46ch]">You forget most of a class within days. Practising at the right times keeps it. We teach you how, and tutor you through the year.</p><More>See Learning</More></div>
            </Link>
            <Link id="scaleup" href="/scaleup" className="card rise lg:col-span-5 bg-[#F6E6D6]">
              <div className="p-6 sm:p-8 lg:pb-0 order-2 lg:order-1"><h3 className="title-mid">Mastermind ScaleUp</h3><p className="text-navy-800 text-lg mt-2">Orders hide in chats. We build the system that catches every one, so you can serve more customers.</p><More>See ScaleUp</More></div>
              <ViewTransition name="picture-scaleup" share="morph" default="none"><div className="p-5 sm:p-8 order-1 lg:order-2 lg:mt-auto"><Orders className="h-[230px] sm:h-[300px]" /></div></ViewTransition>
            </Link>
            <Link id="simulation" href="/simulation-mastery" className="card rise lg:col-span-12 bg-navy-950 text-white lg:!grid lg:grid-cols-[5fr_7fr] lg:items-center">
              <div className="p-6 sm:p-8 lg:p-12 order-2 lg:order-1"><h3 className="title-mid">Mastermind Simulation Mastery</h3><p className="text-navy-100 text-lg mt-2">See how air moves and where metal will break, before anything is built. We train you in Ansys and SimScale.</p><More>See Simulation Mastery</More></div>
              <ViewTransition name="picture-simulation" share="morph" default="none"><div className="order-1 lg:order-2 h-[260px] sm:h-[360px]"><Flow className="h-full" /></div></ViewTransition>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-navy-50 border-t border-navy-200">
        <div className="wrap pt-20 lg:pt-28 pb-10">
          <h2 className="title-big max-w-[22ch]">Three subjects. One way of working.</h2>
          <p className="lead mt-4 max-w-[40rem] mb-6 lg:mb-0">Students, business owners and engineers all go through the same three steps with us.</p>
          <Method />
        </div>
      </section>

      <section id="enquire" className="scroll-mt-16">
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20">
          <div>
            <h2 className="title-big">Not sure which one you need?</h2>
            <p className="lead mt-4 max-w-[30rem]">Tell us the problem. We’ll read it and send it to the right team.</p>
            <Routing className="mt-10 max-w-md" />
          </div>
          <LeadForm />
        </div>
      </section>

      <section className="bg-navy-900 text-white">
        <div className="wrap py-16 lg:py-20 flex flex-wrap items-center justify-between gap-8">
          <h2 className="title-big max-w-[20ch]">You already do the hard work. Let’s make it count.</h2>
          <Magnetic><a href="#enquire" className="btn btn-light focus-ring">Tell us what you need</a></Magnetic>
        </div>
      </section>
    </>
  );
}
