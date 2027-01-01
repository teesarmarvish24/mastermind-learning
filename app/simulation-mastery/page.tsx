import type { Metadata } from "next";
import Beam from "@/components/live/Beam";
import Flow from "@/components/live/Flow";
import Plate from "@/components/live/Plate";
import Questions from "@/components/Questions";
import { ANSYS_LMS_LOGIN_URL, ANSYS_LMS_REQUEST_ACCESS_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Simulation Mastery: Ansys FEA and CFD training | Mastermind Solutions",
  description: "A cohort programme in Ansys FEA, CFD and computational solid mechanics for engineering students and professionals.",
};

const STEPS = [
  ["Request access", "Fill in the form on the learning site."],
  ["Get approved", "Once your enrolment is confirmed, you’re emailed an invite to set your password."],
  ["Attend and practise", "Join live classes, with an Ansys exercise after every session."],
  ["Finish with a record", "Pass the scheduled assessments and receive a completion record."],
];

export default function SimulationPage() {
  return (
    <>
      <section className="-mt-16 relative bg-navy-950 text-white overflow-hidden">
        <Flow className="h-[320px] mt-16 lg:mt-0 lg:!absolute lg:inset-0 lg:h-full" />
        <div className="wrap relative pointer-events-none pt-8 pb-16 lg:pt-44 lg:pb-36">
          <div className="lg:max-w-[38rem] pointer-events-auto">
            <p className="text-bronze-light font-semibold mb-5">Mastermind Simulation Mastery</p>
            <h1 className="title-hero">Run simulations you can actually trust.</h1>
            <p className="text-navy-100 text-lg sm:text-xl leading-relaxed mt-7">A cohort programme in Ansys: structures, fluids and advanced solid mechanics, for engineering students and professionals.</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-9">
              <a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="focus-ring btn-press bg-bronze-light text-navy-950 font-bold px-8 py-4 rounded-md">Request access</a>
              <a href={ANSYS_LMS_LOGIN_URL} className="focus-ring big-link">Log in</a>
            </div>
            <p className="text-navy-200 text-sm leading-relaxed mt-10 max-w-[30rem]">This is ideal flow, which ignores friction. Real air breaks away behind the cylinder, and showing that is what CFD is for.</p>
          </div>
        </div>
      </section>

      <section className="bg-navy-800 text-white">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 items-center">
          <div>
            <p className="text-bronze-light font-semibold mb-4">Module 1: Finite element analysis</p>
            <h2 className="title-big">Structures</h2>
            <p className="text-navy-100 text-lg leading-relaxed mt-6">Meshing, boundary conditions, static and dynamic analysis. You start with cases like this beam, where the right answer can be worked out by hand.</p>
          </div>
          <Beam className="-mx-5 sm:-mx-8 lg:mx-0" />
        </div>
      </section>

      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[7fr_5fr] gap-8 lg:gap-16 items-end">
          <div>
            <p className="text-bronze-dark font-semibold mb-4">Module 2: Computational fluid dynamics</p>
            <h2 className="title-big">Fluids, heat and turbulence</h2>
          </div>
          <p className="text-navy-700 text-lg leading-relaxed">Set up a model in Ansys Fluent that converges, then learn to question what it tells you. A converged answer can still be wrong.</p>
        </div>
      </section>

      <section className="bg-navy-950 text-navy-200">
        <Plate className="[&>figcaption]:wrap" />
        <div className="wrap pt-12 pb-20 lg:pb-28 grid lg:grid-cols-[7fr_5fr] gap-8 lg:gap-16 items-end">
          <div>
            <p className="text-bronze-light font-semibold mb-4">Module 3: Advanced FEA and computational solid mechanics</p>
            <h2 className="title-big text-white">When parts bend, touch and wear out</h2>
          </div>
          <p className="text-lg leading-relaxed">Nonlinear materials, contact, large deformation and fatigue. Most cracks begin at a spot like the edge of this hole.</p>
        </div>
      </section>

      <section className="bg-bronze text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <div>
            <h2 className="title-big">From request to completion</h2>
            <a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="focus-ring btn-press inline-block bg-navy-950 text-white font-bold px-8 py-4 rounded-md mt-8">Request access</a>
          </div>
          <ol className="border-t-2 border-navy-950">
            {STEPS.map(([name, text], i) => (
              <li key={name} className="grid grid-cols-[3rem_1fr] gap-x-4 py-6 border-b border-navy-950/40">
                <span className="font-display text-4xl font-semibold leading-none">{i + 1}</span>
                <div><h3 className="font-display text-2xl font-semibold">{name}</h3><p className="text-lg mt-1">{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <h2 className="title-big">Before you apply.</h2>
          <Questions items={[
            ["Do I need Ansys experience?", "No. The first module starts from first principles. A basic engineering mechanics background helps, at final-year undergraduate level or above."],
            ["Is it self-paced?", "No, it runs as a cohort, with live classes and scheduled assessments. Every class is recorded so you can go back to it."],
            ["How are we assessed?", "Each module has a mix of auto-graded and instructor-graded questions that open and close on set dates."],
            ["Where do I get help?", "In a WhatsApp group with the instructors and other students, and from support inside the learning site."],
          ]} />
        </div>
      </section>
    </>
  );
}
