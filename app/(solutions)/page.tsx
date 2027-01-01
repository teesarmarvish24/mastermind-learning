import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import Guide from "@/components/Guide";
import Logo from "@/components/Logo";
import PageHero from "@/components/PageHero";
import shop from "@/public/photos/clothing-shop.jpg";
import engineer from "@/public/photos/engineer-screens.jpg";
import lesson from "@/public/photos/online-lesson.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mastermind Solutions: online tutorials, business growth and Ansys training" },
  description: "Mastermind Solutions runs three organisations: online tutorials for 300 to 500 level students, growth support for small businesses, and Ansys training for engineers.",
  alternates: { canonical: "/" },
};

const DOORS = [
  { site: "learning", title: "For university students", text: "Live online tutorials for 300 to 500 level, with the recordings and notes kept for you.", photo: lesson, alt: "A student taking notes during a video lesson on a laptop", at: "35% 50%" },
  { site: "scaleup", title: "For business owners", text: "We find what limits a small business, then fix it with you, one stage at a time.", photo: shop, alt: "Two people working at a laptop in a clothing shop", at: "50% 50%" },
  { site: "simulation-mastery", title: "For engineers", text: "Live Ansys training in structures, fluids and advanced solid mechanics.", photo: engineer, alt: "A woman working at a desk with several computer screens", at: "50% 50%" },
] as const;

export default function HomePage() {
  return (
    <>
      <PageHero stage="mark" title="Three organisations that teach by doing" text="Mastermind Solutions runs a tutorial school, a growth practice for small businesses and an engineering simulation school. Each has its own site and its own accounts.">
        <a href="#parts" className="btn focus-ring">Choose yours</a>
      </PageHero>

      <section id="parts" aria-label="The three organisations" className="on-navy scroll-mt-16 px-3 sm:px-5 pb-5">
        <ul className="doors flex flex-col lg:flex-row gap-3 sm:gap-4">
          {DOORS.map((d) => (
            <li key={d.site} data-tint={d.site} className="grid">
              <article className="door">
                <Image src={d.photo} alt={d.alt} sizes="(min-width: 1024px) 50vw, 100vw" style={{ objectPosition: d.at }} />
                <div className="p-6 lg:p-9 w-full">
                  <Logo name={d.site} className="w-44 lg:w-52 h-auto mb-6" />
                  <h2 className="title-mid">{d.title}</h2>
                  <p className="text-lg text-navy-100 mt-3 max-w-[26rem] lg:min-h-[5.25rem]">{d.text}</p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5"><Link href={`/${d.site}`} className="btn focus-ring after:absolute after:inset-0">Visit the site</Link><Link href={`/${d.site}/login`} className="focus-ring plain-link py-2.5">Log in</Link></div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <Guide />

      <Enquire title="Send us a message" text="Choose what it is about and it goes straight to that organisation. We’ll reply by email." />
    </>
  );
}
