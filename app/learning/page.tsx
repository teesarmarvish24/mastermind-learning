import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import LeadForm from "@/components/LeadForm";
import Forgetting from "@/components/live/Forgetting";
import TryFirst from "@/components/live/TryFirst";
import Magnetic from "@/components/motion/Magnetic";
import Questions from "@/components/Questions";
import { Course, Memory, ModulePicture, YearRing } from "@/components/scenes";
import { modules } from "@/lib/modules-data";
import { PERRIO } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mastermind Learning: tutorials and study skills",
  description: "Year-round tutorials with every lesson, file and video in one place, and a course that teaches you how to study.",
};

export default function LearningPage() {
  return (
    <>
      <section>
        <div className="wrap grid lg:grid-cols-2 gap-10 lg:gap-16 items-center pt-10 pb-16 lg:py-20">
          <div className="enter">
            <p className="tag">Mastermind Learning</p>
            <h1 className="title-hero">Remember it on exam day.</h1>
            <p className="lead mt-5 max-w-[32rem]">Tutorials all year, and a course that teaches you how to study so the work you put in stays with you.</p>
            <div className="flex flex-wrap items-center gap-4 mt-8"><Magnetic><a href="#tutoring" className="btn focus-ring">Ask about tutoring</a></Magnetic><Link href="/login" className="btn btn-plain focus-ring">Log in</Link></div>
          </div>
          <ViewTransition name="picture-learning" share="morph" default="none"><div><Memory className="w-full" /></div></ViewTransition>
        </div>
      </section>

      <section className="bg-navy-900 text-white"><div className="wrap section"><h2 className="title-big max-w-[24ch] mb-10">Your notes, as your memory sees them</h2><Forgetting /></div></section>

      <section className="bg-navy-50">
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20 items-center">
          <div className="rise">
            <h2 className="title-big">Tutorials</h2>
            <p className="lead mt-4">Every class in one place. Watch it again, read the notes, download the question papers.</p>
            <p className="text-navy-700 text-lg mt-4">Already enrolled? Open the private link your tutor sent you and your course appears.</p>
            <Link href="/tutorials" className="btn btn-plain focus-ring mt-7">Open my tutorials</Link>
          </div>
          <Course />
        </div>
      </section>

      <section id="tutoring" className="scroll-mt-16">
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20">
          <div><h2 className="title-big">Year-round tutoring, for every year</h2><p className="lead mt-4">Live classes and lessons you take in your own time. In both, you try the question first and get the explanation after.</p><p className="text-navy-700 text-lg mt-4">Choose your year and tell us where you’re stuck. We’ll reply with how it works.</p><YearRing className="mt-10 max-w-[300px]" /></div>
          <LeadForm kind="tutoring" />
        </div>
      </section>

      <section className="bg-navy-50">
        <div className="wrap section">
          <p className="tag">{PERRIO.open ? "Open now" : "Coming soon"}</p>
          <h2 className="title-big max-w-[24ch]">{PERRIO.title.replace("A-Grade", "A\u2011Grade")}</h2>
          <p className="lead mt-4 max-w-[40rem]">Five modules on the PERRIO method. Each one starts with a task, like this:</p>
          <div className="my-12 max-w-3xl"><TryFirst /></div>
          <ol className="border-t border-navy-200">
            {modules.map((m) => (
              <li key={m.slug} className="grid grid-cols-[6rem_1fr] sm:grid-cols-[7rem_1fr] lg:grid-cols-[7rem_5fr_6fr] gap-x-6 lg:gap-x-12 gap-y-2 items-center py-7 border-b border-navy-200">
                <div className="row-span-2 lg:row-span-1"><ModulePicture n={m.number} /></div>
                <h3 className="title-small">{m.title}</h3><p className="text-navy-700 max-lg:col-start-2">{m.intro}</p>
              </li>
            ))}
          </ol>
          {PERRIO.open && <Link href="/signup" className="btn focus-ring mt-10">Start learning</Link>}
        </div>
      </section>

      <section>
        <div className="wrap section grid lg:grid-cols-[4fr_7fr] gap-10 lg:gap-20">
          <h2 className="title-big">Questions students ask</h2>
          <Questions items={[
            ["Who is this for?", "Students who already put in the hours but don’t see it in their grades."],
            ["How do I join a tutorial?", "Your tutor sends you a private link. Open it, create an account, and the course appears under your tutorials."],
            ["Do I need to know any study techniques?", "No. The first module starts from the beginning."],
            ["When does the study course open?", PERRIO.open ? "It is open now. Create an account to start." : "There is no date yet. Send us a message and we’ll tell you when it opens."],
          ]} />
        </div>
      </section>
    </>
  );
}
