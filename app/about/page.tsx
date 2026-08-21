"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible] as const;
}

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} className={`reveal ${visible ? "visible" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export default function AboutPage() {
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden px-5 sm:px-8 -mt-16"
        style={{
          background: "radial-gradient(120% 100% at 50% -10%, #16304E 0%, #040A14 55%, #040A14 100%)",
          padding: "156px 0 100px",
        }}
      >
        <div className="blob animate-driftA" style={{ width: 380, height: 380, background: "#2B5483", top: -110, left: "10%", opacity: 0.32 }} />
        <div className="max-w-4xl mx-auto relative">
          {started && (
            <>
              <p className="animate-fadeUp text-navy-200 font-semibold text-sm uppercase tracking-wider mb-5" style={{ animationDelay: "0ms" }}>
                About us
              </p>
              <h1
                className="animate-fadeUp gradient-text font-display font-semibold leading-[1.1] max-w-2xl"
                style={{ animationDelay: "80ms", fontSize: "clamp(34px, 5.6vw, 54px)" }}
              >
                Two programmes. One belief about how people actually learn.
              </h1>
            </>
          )}
        </div>
      </section>

      {/* STORY */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Our story</p>
          <h2 className="font-display text-3xl font-semibold text-navy-950 mb-6">Where Mastermind Learning started</h2>
          <div className="space-y-5 text-navy-600 leading-relaxed">
            <p>
              Mastermind Learning started with two separate, hands-on teaching efforts — one in
              engineering simulation, one in how students actually study — that shared the same
              conviction: most people don&rsquo;t fail from lack of effort, they fail from lack of
              a system.
            </p>
            <p>
              Ansys Simulation Mastery grew out of years of teaching structural and fluid
              simulation directly, watching engineering students click through Ansys without
              understanding why a result should be trusted. Mastermind (PERRIO) grew out of the
              same pattern in a different room — students studying for hours and still forgetting
              most of it by exam day.
            </p>
            <p>
              Both programmes were built practice-first, on purpose. You do the technique before
              you read the theory. Mastermind Learning exists to bring both under one roof, so the
              same standard of rigor applies whether you&rsquo;re learning to simulate a structure
              or learning to study for one.
            </p>
          </div>
        </Reveal>
      </section>

      {/* MISSION */}
      <section className="bg-navy-50 py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Our mission</p>
            <h2 className="font-display text-3xl font-semibold text-navy-950 mb-6">
              Structured, practice-first learning — for engineers and students alike
            </h2>
            <p className="text-navy-600 leading-relaxed">
              We build programmes that turn effort into real, measurable outcomes: engineers who
              can defend their simulation results, and students whose study time actually converts
              into what they remember on exam day. No endless video libraries, no vague promises —
              just a clear, ordered path from where you are to a real result.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">The founder</p>
          <div className="rounded-2xl border border-navy-100 p-8 flex flex-col sm:flex-row gap-6 items-start">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white font-display font-bold text-xl shrink-0"
              style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)" }}
            >
              ML
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-navy-950 mb-1">Founder &amp; Instructor</h3>
              <p className="text-sm text-navy-500 mb-4">Mastermind Learning</p>
              <p className="text-navy-600 leading-relaxed text-sm">
                Mastermind Learning is built and taught directly by its founder — an engineer and
                educator who has run both the Ansys Simulation Mastery classes and the Mastermind
                (PERRIO) sessions in person, long before either existed as a website. Every module
                in both programmes comes from material tested on real students first.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-24 text-center">
        <Reveal>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950 mb-4">
            Curious which programme fits you?
          </h2>
          <div className="flex flex-wrap gap-4 justify-center mt-6">
            <Link
              href="/ansys-simulation-mastery"
              className="focus-ring btn-press inline-block rounded-[9px] text-white font-bold px-8 py-4 text-[15px]"
              style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)", boxShadow: "0 10px 30px -10px rgba(30,63,102,0.7)" }}
            >
              Ansys Simulation Mastery
            </Link>
            <Link
              href="/mastermind"
              className="focus-ring btn-press inline-block rounded-[9px] text-navy-950 font-bold px-8 py-4 text-[15px] border-[1.5px] border-navy-200"
            >
              Mastermind (PERRIO)
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
