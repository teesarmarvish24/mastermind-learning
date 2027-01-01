import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LeadForm from "@/components/LeadForm";
import shop from "@/public/photos/clothing-shop.jpg";
import engineer from "@/public/photos/engineer-screens.jpg";
import lesson from "@/public/photos/online-lesson.jpg";

export const metadata: Metadata = {
  title: "Mastermind Solutions: online tutorials, business systems and Ansys training",
  description: "Online tutorials for students, order and payment systems for small businesses, and Ansys training for engineers.",
};

const TUTORIAL = [
  ["Live lessons", "You join by video and can stop the tutor to ask a question."],
  ["Recordings and notes", "Videos, notes and past questions stay in your account."],
  ["Private access", "Your tutor sends you a link. Open it, sign up, and your course is there."],
];
const OTHERS = [
  { name: "Mastermind ScaleUp", title: "For small businesses", text: "We set up how your business takes orders, confirms payments, plans the week and updates customers.", href: "/scaleup", link: "About ScaleUp", photo: shop, alt: "Two people working at a laptop in a clothing shop" },
  { name: "Simulation Mastery", title: "For engineers", text: "Ansys training in structures, fluids and advanced solid mechanics. Live online classes with exercises.", href: "/simulation-mastery", link: "About Simulation Mastery", photo: engineer, alt: "A woman working at a desk with several computer screens" },
];

export default function HomePage() {
  return (
    <div className="text-navy-950">
      <section className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))] lg:pr-14 py-12 lg:py-20 self-center">
          <h1 className="font-display font-bold text-[clamp(2.2rem,1.5rem+2.3vw,3.5rem)] leading-[1.08] tracking-[-0.025em]">Online tutorials with a tutor who answers your questions</h1>
          <p className="text-lg text-navy-800 leading-relaxed mt-5 max-w-[30rem]">Join live lessons from home. Afterwards, the recordings, notes and past questions are in your account.</p>
          <div className="flex flex-wrap gap-3 mt-8"><Link href="/learning#tutoring" className="btn btn-navy focus-ring">Ask about tutorials</Link><Link href="/login" className="btn btn-plain focus-ring">Student log in</Link></div>
        </div>
        <Image src={lesson} alt="A student taking notes during a video lesson on a laptop" preload sizes="(min-width: 1024px) 55vw, 100vw" className="w-full h-[300px] sm:h-[440px] lg:h-[calc(100svh-4rem)] lg:max-h-[760px] object-cover" />
      </section>

      <section className="wrap py-16 lg:py-24 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-mid">How the tutorials work</h2>
        <dl>
          {TUTORIAL.map(([name, text]) => <div key={name} className="grid sm:grid-cols-[14rem_1fr] gap-x-8 gap-y-1 py-5 border-t border-navy-200 text-lg"><dt className="font-semibold">{name}</dt><dd className="text-navy-800">{text}</dd></div>)}
        </dl>
      </section>

      <section className="wrap pb-16 lg:pb-24">
        <h2 className="title-mid mb-8">We also work with businesses and engineers</h2>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
          {OTHERS.map((o) => (
            <article key={o.href}>
              <Image src={o.photo} alt={o.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[3/2] object-cover" />
              <p className="text-navy-700 mt-5">{o.name}</p>
              <h3 className="title-small mt-1">{o.title}</h3>
              <p className="text-navy-800 text-lg leading-relaxed mt-2 max-w-[34rem]">{o.text}</p>
              <Link href={o.href} className="focus-ring inline-block py-2 mt-2 font-semibold underline underline-offset-4 decoration-navy-400 hover:decoration-navy-950">{o.link}</Link>
            </article>
          ))}
        </div>
      </section>

      <section id="enquire" className="bg-navy-50 scroll-mt-16">
        <div className="wrap py-16 lg:py-24 grid lg:grid-cols-[4fr_7fr] gap-10 lg:gap-16">
          <div><h2 className="title-mid">Send us a message</h2><p className="text-lg text-navy-800 mt-3">Tell us what you need help with. We’ll reply by email.</p></div>
          <LeadForm />
        </div>
      </section>
    </div>
  );
}
