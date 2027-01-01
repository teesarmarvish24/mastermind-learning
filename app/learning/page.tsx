import type { Metadata } from "next";
import Link from "next/link";
import Forgetting from "@/components/live/Forgetting";
import TryFirst from "@/components/live/TryFirst";
import Questions from "@/components/Questions";
import { modules } from "@/lib/modules-data";
import { PERRIO } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mastermind Learning: tutorials and study skills",
  description: "Tutorials with every lesson, file and video in one place, and a practice-first course on how to study.",
};

const KEPT = [
  ["Lessons", "In the order you were taught them, with notes."],
  ["Videos", "Watch a class again the night before the test."],
  ["Files", "Slides, question papers and worked solutions to download."],
];

export default function LearningPage() {
  return (
    <>
      <section className="-mt-16 bg-navy-950 text-white">
        <div className="wrap pt-32 pb-16 lg:pt-36 lg:pb-24 grid lg:grid-cols-[6fr_6fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="text-bronze-light font-semibold mb-5">Mastermind Learning</p>
            <h1 className="title-hero">Study smarter. Feel the change.</h1>
            <p className="text-navy-200 text-lg sm:text-xl leading-relaxed mt-7 max-w-[32rem]">Tutorials that keep every class in one place, and a course that teaches you how to study for it.</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-9">
              <Link href="/contact" className="focus-ring btn-press bg-bronze-light text-navy-950 font-bold px-8 py-4 rounded-md">Ask about tutorials</Link>
              <Link href="/login" className="focus-ring big-link">Log in</Link>
            </div>
          </div>
          <TryFirst />
        </div>
      </section>

      <section className="bg-bronze text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <div>
            <h2 className="title-big">Tutorials</h2>
            <p className="text-lg leading-relaxed mt-5 max-w-[30rem]">For enrolled students. Your tutor sends a private link, you join the course, and everything from class is waiting there.</p>
            <Link href="/tutorials" className="focus-ring big-link mt-6">Open my tutorials</Link>
          </div>
          <dl className="border-t-2 border-navy-950">
            {KEPT.map(([name, text]) => (
              <div key={name} className="grid sm:grid-cols-[2fr_3fr] gap-x-8 gap-y-1 items-baseline py-6 border-b border-navy-950/40">
                <dt className="font-display text-3xl sm:text-4xl font-semibold">{name}</dt><dd className="text-lg">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-navy-900 text-white">
        <div className="wrap py-20 lg:py-28">
          <h2 className="title-big max-w-3xl mb-12 lg:mb-16">You understood it in class. Then this happens.</h2>
          <Forgetting />
        </div>
      </section>

      <section className="bg-white text-navy-950">
        <div className="wrap py-20 lg:py-28">
          <div className="grid lg:grid-cols-[7fr_5fr] gap-6 lg:gap-16 items-end mb-12">
            <h2 className="title-big">{PERRIO.title.replace("A-Grade", "A\u2011Grade")}</h2>
            <p className="text-navy-700 text-lg leading-relaxed">{!PERRIO.open && <strong className="text-bronze-dark">Coming soon. </strong>}Five modules on the PERRIO method. In each one you try the technique first, then read why it works.</p>
          </div>
          <ol className="border-t-2 border-navy-950">
            {modules.map((m) => (
              <li key={m.slug} className="grid lg:grid-cols-[5rem_5fr_6fr] gap-x-8 gap-y-3 py-8 border-b border-navy-200">
                <span className="font-display text-5xl font-semibold text-bronze-dark leading-none">{m.number}</span>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">{m.title}</h3>
                <p className="text-navy-700 leading-relaxed">{m.intro}</p>
              </li>
            ))}
          </ol>
          {PERRIO.open && <Link href="/signup" className="focus-ring btn-press inline-block bg-navy-950 text-white font-bold px-8 py-4 rounded-md mt-10">Start learning</Link>}
        </div>
      </section>

      <section className="bg-navy-100 text-navy-950">
        <div className="wrap py-20 lg:py-28 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-20">
          <div>
            <h2 className="title-big">Before you ask.</h2>
            <Link href="/contact" className="focus-ring big-link mt-6">Ask something else</Link>
          </div>
          <Questions items={[
            ["Who is this for?", "University students who already put in the hours but don’t see it in their grades, and want a system instead of more willpower."],
            ["How do I join a tutorial?", "Your tutor sends you a private link. Open it, create an account, and the course appears under your tutorials."],
            ["Do I need to know study techniques already?", "No. The course starts with a foundation module, so you don’t need to have heard of active recall or spaced retrieval."],
            ["When does the study course open?", PERRIO.open ? "It is open now. Create an account to start the first module." : "There is no date yet. Send us a message and we’ll tell you when it opens."],
          ]} />
        </div>
      </section>
    </>
  );
}
