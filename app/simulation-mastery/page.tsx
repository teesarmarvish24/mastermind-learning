import type { Metadata } from "next";
import { ViewTransition } from "react";
import Beam from "@/components/live/Beam";
import Flow from "@/components/live/Flow";
import Mesh from "@/components/live/Mesh";
import Magnetic from "@/components/motion/Magnetic";
import Story from "@/components/motion/Story";
import { Crack, Heat } from "@/components/scenes";
import Questions from "@/components/Questions";
import { ANSYS_LMS_LOGIN_URL, ANSYS_LMS_REQUEST_ACCESS_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Simulation Mastery: Ansys and SimScale training | Mastermind Solutions",
  description: "A group programme in structures, fluids and advanced solid mechanics, for engineering students and professionals.",
};

export default function SimulationPage() {
  return (
    <>
      <section className="relative bg-navy-950 text-white overflow-hidden">
        <ViewTransition name="picture-simulation" share="morph" default="none"><div className="h-[300px] lg:absolute lg:inset-0 lg:h-full"><Flow hero className="h-full" /></div></ViewTransition>
        <div className="wrap relative pointer-events-none pt-8 pb-16 lg:py-32">
          <div className="enter lg:max-w-[35rem] pointer-events-auto">
            <p className="tag !text-bronze-light">Mastermind Simulation Mastery</p>
            <h1 className="title-hero">Test it before you build it.</h1>
            <p className="text-navy-100 text-lg sm:text-xl leading-relaxed mt-5">Learn Ansys and SimScale with live classes, real exercises and an instructor who checks your work.</p>
            <div className="flex flex-wrap items-center gap-4 mt-8"><Magnetic><a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="btn btn-light focus-ring">Request access</a></Magnetic><a href={ANSYS_LMS_LOGIN_URL} className="btn btn-plain !text-white !border-navy-400 focus-ring">Log in</a></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap section grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 items-center">
          <div><p className="tag">Module 1: FEA</p><h2 className="title-big">Will it bend, or will it break?</h2><p className="lead mt-4">You start with parts like this beam, where the answer can be checked by hand. Then you move to parts where it can’t.</p></div>
          <Beam />
        </div>
      </section>

      <section className="bg-navy-50">
        <div className="wrap section grid lg:grid-cols-[6fr_5fr] gap-10 lg:gap-20 items-center">
          <div className="max-lg:order-2"><Mesh /></div>
          <div><p className="tag">In every module</p><h2 className="title-big">Know when the computer is wrong</h2><p className="lead mt-4">Software cuts a part into small pieces and works on each one. If the pieces are too big, the picture looks fine but the answer is wrong. We teach you to check.</p></div>
        </div>
      </section>

      <section>
        <div className="wrap section grid md:grid-cols-2 gap-x-16 gap-y-12">
          <div className="rise border-t-2 border-navy-950 pt-6"><Heat /><p className="tag mt-6">Module 2: CFD</p><h2 className="title-mid">Air, water and heat</h2><p className="text-navy-700 text-lg mt-3">How fluids move around and through things, as in the picture at the top of this page. You learn to set it up so it finishes, and to question the result.</p></div>
          <div className="rise border-t-2 border-navy-950 pt-6"><Crack /><p className="tag mt-6">Module 3: Advanced FEA</p><h2 className="title-mid">When parts touch, stretch and wear out</h2><p className="text-navy-700 text-lg mt-3">Materials that don’t spring back, parts that press together, and loads repeated until something cracks.</p></div>
        </div>
      </section>

      <section className="bg-navy-50">
        <div className="wrap section grid lg:grid-cols-[5fr_6fr] gap-12 lg:gap-20">
          <div className="lg:sticky lg:top-28 self-start"><h2 className="title-big">From request to completion</h2><a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="btn focus-ring mt-8">Request access</a></div>
          <Story steps={[["Request access", "Fill in a short form on the learning site."], ["Get approved", "We confirm your place and email you an invite."], ["Attend and practise", "Live classes, each followed by an exercise you do yourself."], ["Finish", "Pass the assessments and receive your completion record."]]} />
        </div>
      </section>

      <section>
        <div className="wrap section grid lg:grid-cols-[4fr_7fr] gap-10 lg:gap-20">
          <h2 className="title-big">Before you apply</h2>
          <Questions items={[
            ["Do I need Ansys experience?", "No. The first module starts from the beginning. It helps to know basic engineering mechanics, at final-year undergraduate level or above."],
            ["Can I go at my own pace?", "You learn with a group, on set dates. Every class is recorded, so you can watch it again."],
            ["How are we assessed?", "Each module has questions that open and close on set dates. Some are marked by the system and some by the instructor."],
            ["Where do I get help?", "In a WhatsApp group with the instructors and other students, and from support on the learning site."],
          ]} />
        </div>
      </section>
    </>
  );
}
