import type { Metadata } from "next";
import Link from "next/link";
import Photo from "@/components/Photo";
import PageHero from "@/components/PageHero";
import Rows from "@/components/Rows";
import photo from "@/public/photos/two-students.jpg";

export const metadata: Metadata = { title: "About | Mastermind Solutions", description: "Who runs Mastermind Solutions, how it started, and what its three parts do.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageHero stage="mark" title={<>It began with <em>two classes</em></>} text="Mastermind teaches students and engineers, and sets up systems for small businesses. There are three parts under one name.">
        <Link href="/contact" className="btn focus-ring">Contact us</Link>
      </PageHero>
      <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-big">How it started</h2>
        <div className="text-xl leading-relaxed space-y-6 max-w-[62ch]">
          <p>It began with two classes taught in person by one engineer. In the first, engineering students could click through Ansys but could not say why the answer should be trusted. In the second, students read for hours and forgot most of it by exam day.</p>
          <p>The same change helped both groups: try the real task first, then learn the theory that explains it. Those classes became Simulation Mastery and Mastermind Learning. ScaleUp was added later for small businesses.</p>
        </div>
      </section>
      <Photo src={photo} alt="Two students reading a notebook together outdoors" />
      <Rows title="What each part does" items={[
        ["Mastermind Learning", "Online tutorials for 300, 400 and 500 level university students.", "/learning"],
        ["Mastermind ScaleUp", "Order, payment and delivery systems for small businesses.", "/scaleup"],
        ["Simulation Mastery", "Live online Ansys training for engineers.", "/simulation-mastery"],
      ]} />
      <Rows title="How we work" items={[
        ["Practice first", "You try the task before we explain it, so the explanation answers a question you already have."],
        ["Checked answers", "We show how to test whether an answer is right, in an exam, a simulation or a business."],
        ["Plain language", "If we can’t say it simply, we haven’t understood your problem yet."],
      ]} />
    </>
  );
}
