import type { Metadata } from "next";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import PlanSteps from "@/components/PlanSteps";
import Questions from "@/components/Questions";
import TrussLab from "@/components/TrussLab";
import { ANSYS_LMS_LOGIN_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: { absolute: "Mastermind Simulation Mastery: live online Ansys training" },
  description: "Live online Ansys training in structures, fluids and advanced solid mechanics, for engineering students and professionals.",
  alternates: { canonical: "/simulation-mastery" },
};

const MODULES = [
  ["Structures (FEA)", "You set up and mesh real geometry, read stress, strain and deformation, and check the result against a hand calculation.", ["Meshing", "Boundary conditions", "Static and linear analysis"]],
  ["Fluids (CFD)", "You run flow simulations in Ansys Fluent, choose a turbulence model for a reason, and present the results clearly.", ["Boundary layers", "Turbulence models", "Ansys Fluent"]],
  ["Advanced FEA", "You learn the solver settings that get a difficult run to converge.", ["Nonlinear materials", "Large deformation", "Contact and plasticity"]],
] as const;
const TOOLS = [
  ["Beam calculator", "σ = M y ÷ I", "Deflection, bending moment, stress and safety factor for six common cases.", "/simulation-mastery/beam"],
  ["First mesh layer", "y = y⁺ μ ÷ (ρ uτ)", "The first layer height for your target y+, and how many layers to use.", "/simulation-mastery/first-layer"],
  ["Mesh check", "GCI = 1.25 e ÷ (rᵖ − 1)", "Is your mesh fine enough? Compare one result on three meshes.", "/simulation-mastery/mesh-check"],
] as const;
const JOIN = [
  ["Ask for a place", "Create a free account, choose a plan and tell us what you study or do."],
  ["Pay the commitment fee", "We email you the amount and how to pay. It holds your place."],
  ["Get enrolled", "We confirm the payment and the modules open in your account."],
] as const;

export default function SimulationPage() {
  return (
    <>
      <section className="on-navy relative">
        <div aria-hidden="true" className="grid-lines absolute inset-0" />
        <div className="wrap relative pt-10 lg:pt-14 pb-14">
          <div className="grid lg:grid-cols-[7fr_5fr] gap-x-16 gap-y-6 items-end">
            <h1 className="title-hero">Learn Ansys, and know when the answer is right</h1>
            <div><p className="text-xl leading-relaxed text-navy-100">Live online classes for engineering students and professionals, with an exercise after each one.</p><div className="flex flex-wrap gap-3 mt-7"><Link href="/simulation-mastery/signup" className="btn focus-ring">Create a free account</Link><a href="#modules" className="btn btn-plain focus-ring">See the modules</a></div></div>
          </div>
          <TrussLab />
        </div>
      </section>

      <section id="modules" className="wrap py-16 lg:py-24 scroll-mt-16">
        <h2 className="title-big max-w-[20ch]">Three modules, from first mesh to plasticity</h2>
        <ol className="grid lg:grid-cols-3 border border-navy-300 mt-10 bg-white">
          {MODULES.map(([name, text, topics], i) => <li key={name} className="p-6 sm:p-8 max-lg:border-b lg:border-r last:border-0 border-navy-300 flex flex-col"><h3 className="title-mid">{i + 1}. {name}</h3><p className="text-lg mt-4 mb-7">{text}</p><ul className="mt-auto border-t border-navy-300">{topics.map((t) => <li key={t} className="py-2.5 border-b border-navy-200">{t}</li>)}</ul></li>)}
        </ol>
      </section>

      <section id="tools" className="on-navy scroll-mt-16"><div className="wrap py-16 lg:py-24">
        <h2 className="title-big">Check a simulation against theory</h2><p className="text-lg text-navy-100 mt-4 max-w-[36rem]">Three free calculators. No account needed.</p>
        <ul className="mt-10 border-t border-navy-600">{TOOLS.map(([name, formula, text, href]) => <li key={name} className="relative border-b border-navy-600 hover:bg-navy-900 transition-colors duration-200"><div className="grid md:grid-cols-[4fr_5fr_5fr] gap-x-10 gap-y-2 items-baseline py-7 md:px-4"><h3 className="title-small"><Link href={href} className="focus-ring after:absolute after:inset-0">{name}</Link></h3><p aria-hidden="true" className="text-2xl text-flame whitespace-nowrap">{formula}</p><p className="text-lg text-navy-100">{text}</p></div></li>)}</ul>
      </div></section>

      <section id="join" className="wrap py-16 lg:py-24 scroll-mt-16">
        <h2 className="title-big">How to join</h2>
        <ol className="grid md:grid-cols-3 gap-8 mt-10">{JOIN.map(([name, text], i) => <li key={name} className="border-t-4 border-navy-800 pt-5"><h3 className="title-small">{i + 1}. {name}</h3><p className="text-lg mt-2">{text}</p></li>)}</ol>
        <div className="mt-16"><PlanSteps site="simulation-mastery" /></div>
        <p className="mt-10">Enrolled on our earlier Ansys site? <a href={ANSYS_LMS_LOGIN_URL} className="focus-ring plain-link inline-block py-2">Log in there</a></p>
      </section>

      <section className="wrap pb-16 lg:pb-24 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-big">Before you apply</h2>
        <Questions items={[
          ["Do I need Ansys experience?", "No. The first module starts from the beginning. It helps to know basic engineering mechanics, at final-year undergraduate level or above."],
          ["Who is it for?", "Students and professionals in mechanical, aerospace, civil, biomedical and automotive engineering."],
          ["Can I go at my own pace?", "You learn with a group, on set dates. Every class is recorded, so you can watch it again."],
          ["How are we assessed?", "Each module has questions that open and close on set dates. Some are marked by the system and some by the instructor."],
        ]} />
      </section>

      <Enquire kind="training" title="Ask about the training" text="Tell us which module you want and what you work on. We’ll reply by email." />
    </>
  );
}
