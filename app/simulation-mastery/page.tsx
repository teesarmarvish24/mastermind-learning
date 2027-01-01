import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Questions from "@/components/Questions";
import Rows from "@/components/Rows";
import Link from "next/link";
import PlanSteps from "@/components/PlanSteps";
import { ANSYS_LMS_LOGIN_URL } from "@/lib/site-config";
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
        <Link href="/plans/simulation" className="btn focus-ring">Request access</Link><Link href="/login?redirectedFrom=/tutorials" className="btn btn-plain focus-ring">Log in</Link>
      </PageHero>

      <Rows id="modules" title="The three modules" items={[
        ["1. Structures (FEA)", "Meshing, boundary conditions, and static and linear analysis. You set up and mesh real geometry, read stress, strain and deformation, and check the result against a hand calculation."],
        ["2. Fluids (CFD)", "Turbulence modelling and boundary layers in Ansys Fluent. You run flow simulations, choose a turbulence model for a reason, and present the results clearly."],
        ["3. Advanced FEA", "Nonlinear materials, large deformation, contact and plasticity. You learn the solver settings that get a difficult run to converge."],
      ]} />

      <Photo src={photo} alt="A woman writing the equations of fluid flow on a screen" />

      <Rows title="Free calculators" text="Check a simulation against theory. No account needed." items={[
        ["Beam calculator", "Deflection, bending moment, stress and safety factor for six common cases.", "/simulation-mastery/beam"],
        ["First mesh layer calculator", "Reynolds number, first layer height for your target y+, and the number of layers.", "/simulation-mastery/first-layer"],
      ]} />

      <Rows title="How to join" items={[
        ["1. Request access", "Create a free account, choose a plan and tell us your university or company and what you study."],
        ["2. Pay the commitment fee", "We email you the amount and how to pay. It holds your place."],
        ["3. Get enrolled", "We confirm the payment and open your plan. The modules appear in your account."],
        ["4. Start learning", "Join the live classes, watch the recordings again when you need to, and take the assessments."],
      ]} />

      <section id="plans" className="wrap py-16 lg:py-24 scroll-mt-16">
        <div className="lg:flex items-end justify-between gap-10 mb-8 lg:mb-12"><h2 className="title-big max-w-[18ch]">Choose how far to go</h2><p className="text-lg text-navy-800 mt-3 max-w-[30rem]">One account covers all three modules. Look around on Free before you pay anything.</p></div>
        <PlanSteps programme="simulation" />
      </section>

      <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <div className="self-start"><h2 className="title-big">Before you apply</h2><Link href="/plans/simulation" className="btn btn-navy focus-ring mt-6">Request access</Link><p className="mt-5">Enrolled on our earlier Ansys site? <a href={ANSYS_LMS_LOGIN_URL} className="focus-ring plain-link inline-block py-2">Log in there</a></p></div>
        <Questions items={[
          ["Do I need Ansys experience?", "No. The first module starts from the beginning. It helps to know basic engineering mechanics, at final-year undergraduate level or above."],
          ["Who is it for?", "Students and professionals in mechanical, aerospace, civil, biomedical and automotive engineering."],
          ["Can I go at my own pace?", "You learn with a group, on set dates. Every class is recorded, so you can watch it again."],
          ["How are we assessed?", "Each module has questions that open and close on set dates. Some are marked by the system and some by the instructor."],
          ["Where do I get help?", "Ask under any lesson in your account, or in the class WhatsApp group."],
        ]} />
      </section>
    </>
  );
}
