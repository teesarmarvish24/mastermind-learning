import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Enquire from "@/components/Enquire";
import Guide from "@/components/Guide";
import Logo from "@/components/Logo";
import PageHero from "@/components/PageHero";
import Rows from "@/components/Rows";
import shop from "@/public/photos/clothing-shop.jpg";
import engineer from "@/public/photos/engineer-screens.jpg";
import lesson from "@/public/photos/online-lesson.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mastermind Solutions: online tutorials, business systems and Ansys training" },
  description: "Online tutorials for 300 to 500 level students, order and payment systems for small businesses, and Ansys training for engineers.",
  alternates: { canonical: "/" },
};

const DOORS = [
  { logo: "learning", title: "Online tutorials", text: "Live classes for 300 to 500 level students, kept in your account to watch again.", href: "/learning", photo: lesson, alt: "A student taking notes during a video lesson on a laptop", at: "35% 50%" },
  { logo: "scaleup", title: "Business systems", text: "One place for a small business to keep its orders, payments, deliveries and customers.", href: "/scaleup", photo: shop, alt: "Two people working at a laptop in a clothing shop", at: "50% 50%" },
  { logo: "simulation-mastery", title: "Ansys training", text: "Live classes in structures, fluids and advanced solid mechanics, with exercises.", href: "/simulation-mastery", photo: engineer, alt: "A woman working at a desk with several computer screens", at: "50% 50%" },
] as const;

export default function HomePage() {
  return (
    <>
      <PageHero stage="mark" title={<>Tutorials, business systems and <em>engineering simulation</em></>} text="We teach university students online, set up systems for small businesses, and train engineers in Ansys.">
        <Link href="/learning" className="btn focus-ring">Online tutorials</Link><a href="#parts" className="btn btn-plain focus-ring">See all three</a>
      </PageHero>

      <section id="parts" aria-label="The three parts of Mastermind" className="on-navy scroll-mt-16 px-3 sm:px-5 pb-5">
        <ul className="doors flex flex-col lg:flex-row gap-3 sm:gap-4">
          {DOORS.map((d) => (
            <li key={d.href} className="grid">
              <article className="door">
                <Image src={d.photo} alt={d.alt} sizes="(min-width: 1024px) 50vw, 100vw" style={{ objectPosition: d.at }} />
                <div className="p-6 lg:p-9 w-full">
                  <Logo name={d.logo} className="w-44 lg:w-52 h-auto mb-6" />
                  <h2 className="title-mid lg:!text-[2.7rem]"><Link href={d.href} className="focus-ring after:absolute after:inset-0">{d.title}</Link></h2>
                  <p className="text-lg text-navy-100 mt-3 flex items-end justify-between gap-5 lg:min-h-[5.25rem]"><span className="max-w-[26rem]">{d.text}</span><ArrowRight aria-hidden="true" size={32} className="shrink-0 text-flame" /></p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <Guide />

      <Rows title="Free tools" text="Open one and use it. You don’t need an account." items={[
        ["Study planner", "Enter your exams and topics and get a revision timetable for your calendar.", "/learning/planner"],
        ["Grade calculator", "Work out your GPA, and what you need next to reach your target.", "/learning/grades"],
        ["Business check", "Eight questions that show which part of your business to fix first.", "/scaleup/check"],
        ["Delivery dates", "See how many orders your team can finish and which date you can promise.", "/scaleup/delivery-dates"],
        ["Beam calculator", "Bending, stress and safety factor for common beams.", "/simulation-mastery/beam"],
        ["First mesh layer", "The wall layer height to use in a CFD mesh.", "/simulation-mastery/first-layer"],
      ]} />

      <Enquire title="Send us a message" text="Tell us what you need help with. We’ll reply by email." />
    </>
  );
}
