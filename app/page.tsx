import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import PageHero from "@/components/PageHero";
import Rows from "@/components/Rows";
import shop from "@/public/photos/clothing-shop.jpg";
import engineer from "@/public/photos/engineer-screens.jpg";
import lesson from "@/public/photos/online-lesson.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mastermind Solutions: online tutorials, business systems and Ansys training" },
  description: "Online tutorials for students, order and payment systems for small businesses, and Ansys training for engineers.",
  alternates: { canonical: "/" },
};

const OTHERS = [
  { name: "Mastermind ScaleUp", title: "For small businesses", text: "We set up how your business takes orders, confirms payments, plans the week and updates customers.", href: "/scaleup", link: "About ScaleUp", photo: shop, alt: "Two people working at a laptop in a clothing shop" },
  { name: "Simulation Mastery", title: "For engineers", text: "Ansys training in structures, fluids and advanced solid mechanics. Live online classes with exercises.", href: "/simulation-mastery", link: "About Simulation Mastery", photo: engineer, alt: "A woman working at a desk with several computer screens" },
];

export default function HomePage() {
  return (
    <>
      <PageHero title="Online tutorials with a tutor who answers your questions" text="Join live lessons from home. Afterwards, the recordings, notes and past questions are in your account." photo={lesson} alt="A student taking notes during a video lesson on a laptop">
        <Link href="/learning#tutoring" className="btn btn-navy focus-ring">Ask about tutorials</Link><Link href="/login" className="btn btn-plain focus-ring">Student log in</Link>
      </PageHero>

      <Rows title="How the tutorials work" items={[
        ["Live lessons", "You join by video and can stop the tutor to ask a question."],
        ["Recordings and notes", "Videos, notes and past questions stay in your account."],
        ["Quizzes", "Short tests after a lesson, marked straight away, with the reason for each answer."],
        ["Private access", "Your tutor sends you a link. Open it, sign up, and your course is there."],
      ]} />

      <section className="wrap py-14 lg:py-20">
        <h2 className="title-mid mb-8">We also work with businesses and engineers</h2>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
          {OTHERS.map((o) => (
            <article key={o.href}>
              <Image src={o.photo} alt={o.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[3/2] object-cover" />
              <div className="clear mt-5"><p className="text-navy-800">{o.name}</p>
              <h3 className="title-small mt-1">{o.title}</h3>
              <p className="text-navy-900 text-lg leading-relaxed mt-2 max-w-[34rem]">{o.text}</p>
              <Link href={o.href} className="focus-ring inline-block py-2 mt-2 plain-link">{o.link}</Link></div>
            </article>
          ))}
        </div>
      </section>

      <Rows title="Free tools" text="No account needed." items={[
        ["Study planner", "Enter your exams and topics and get a revision timetable for your calendar.", "/learning/planner"],
        ["Grade calculator", "Work out your GPA, and what you need next to reach your target.", "/learning/grades"],
        ["Business check", "Eight questions that show which part of your business to fix first.", "/scaleup/check"],
        ["Delivery date calculator", "See how many orders your team can finish and which date you can promise.", "/scaleup/delivery-dates"],
        ["Beam calculator", "Bending, stress and safety factor for common beams.", "/simulation-mastery/beam"],
        ["First mesh layer calculator", "The wall layer height to use in a CFD mesh.", "/simulation-mastery/first-layer"],
      ]} />

      <Enquire title="Send us a message" text="Tell us what you need help with. We’ll reply by email." />
    </>
  );
}
