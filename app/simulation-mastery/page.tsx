import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Questions from "@/components/Questions";
import Rows from "@/components/Rows";
import { ANSYS_LMS_LOGIN_URL, ANSYS_LMS_REQUEST_ACCESS_URL } from "@/lib/site-config";
import Photo from "@/components/Photo";
import TrussLab from "@/components/TrussLab";
import photo from "@/public/photos/equations.jpg";

export const metadata: Metadata = {
  title: "Ansys training online | Mastermind Simulation Mastery",
  description: "Live online Ansys training in structures, fluids and advanced solid mechanics, for engineering students and professionals.",
  alternates: { canonical: "/simulation-mastery" },
};

export default function SimulationPage() {
  return (
    <>
      <PageHero object={<TrussLab />} title={<>Learn Ansys, and know when <em>the answer is right</em></>} text="Live online classes for engineering students and professionals, with an exercise after each one.">
        <a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="btn focus-ring">Request access</a><a href={ANSYS_LMS_LOGIN_URL} className="btn btn-plain focus-ring">Log in</a>
      </PageHero>

      <Rows id="modules" title="The three modules" items={[
        ["1. Structures (FEA)", "Loads, supports, meshing and stress. You start with parts that can be checked by hand, then move to parts that can’t."],
        ["2. Fluids (CFD)", "Air, water and heat moving around and through things. You learn to set up a run that finishes, and to question the result."],
        ["3. Advanced FEA", "Materials that don’t spring back, parts that press together, and loads repeated until something cracks."],
      ]} />

      <Photo src={photo} alt="A woman writing the equations of fluid flow on a screen" />

      <Rows title="Free calculators" text="Check a simulation against theory. No account needed." items={[
        ["Beam calculator", "Deflection, bending moment, stress and safety factor for six common cases.", "/simulation-mastery/beam"],
        ["First mesh layer calculator", "Reynolds number, first layer height for your target y+, and the number of layers.", "/simulation-mastery/first-layer"],
      ]} />

      <Rows title="How to join" items={[
        ["1. Request access", "Fill in a short form on the learning site."],
        ["2. Get approved", "We confirm your place and email you an invite."],
        ["3. Attend and practise", "Join the live classes and do the exercise after each one."],
        ["4. Finish", "Pass the assessments and receive your completion record."],
      ]} />

      <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <div className="self-start"><h2 className="title-big">Before you apply</h2><a href={ANSYS_LMS_REQUEST_ACCESS_URL} className="btn btn-navy focus-ring mt-6">Request access</a></div>
        <Questions items={[
          ["Do I need Ansys experience?", "No. The first module starts from the beginning. It helps to know basic engineering mechanics, at final-year undergraduate level or above."],
          ["Can I go at my own pace?", "You learn with a group, on set dates. Every class is recorded, so you can watch it again."],
          ["How are we assessed?", "Each module has questions that open and close on set dates. Some are marked by the system and some by the instructor."],
          ["Where do I get help?", "In a WhatsApp group with the instructors and other students, and from support on the learning site."],
        ]} />
      </section>
    </>
  );
}
