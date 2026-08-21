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

const PROGRAMMES = [
  {
    href: "/ansys-simulation-mastery",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M4 18L9 8l4 7 3-5 4 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 20h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    kicker: "Engineering",
    title: "Ansys Simulation Mastery",
    description:
      "The paid, hands-on programme in FEA, CFD, and Advanced FEA / Computational Solid Mechanics — for engineering students and professionals who want real simulation skill.",
    stats: [
      ["3", "Simulation domains"],
      ["Live", "Cohort-based LMS"],
    ],
  },
  {
    href: "/mastermind",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 4l8 4-8 4-8-4 8-4z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
    kicker: "Learning skills",
    title: "Mastermind (PERRIO)",
    description:
      "A five-module system that rewires how you study — built for university students who work hard but don't feel it converting into results.",
    stats: [
      ["5", "Structured modules"],
      ["250+", "Students already in"],
    ],
  },
];

const VALUE_PROPS = [
  {
    title: "One brand, real standards",
    description: "Every programme under Mastermind Learning is built practice-first and held to the same bar for rigor.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 3l2.6 5.6 6.1.8-4.5 4.3 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.5-4.3 6.1-.8L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Built by people who teach it",
    description: "Both programmes come from people who have taught this material directly, not licensed generic content.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M4 19.5V6a2 2 0 012-2h10.5A1.5 1.5 0 0118 5.5V17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M6.5 22H18a2 2 0 002-2v-1H8a2 2 0 00-2 2v1z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Structured, not scattered",
    description: "No endless video libraries. Each programme is a clear, ordered path from where you are to a real outcome.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3.5" y="4" width="17" height="4" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3.5" y="10" width="17" height="4" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3.5" y="16" width="10" height="4" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    title: "Nigerian roots, global standard",
    description: "Built for Nigerian and international students alike, with local payment options and no compromise on quality.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5S14.2 18.2 12 20.5c-2.2-2.3-3.4-5.3-3.4-8.5S9.8 5.8 12 3.5z" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I went from failing my FEA coursework to leading simulation on my final year project. The way this programme teaches Ansys just clicks.",
    name: "Chidera A.",
    role: "Ansys Simulation Mastery",
  },
  {
    quote:
      "PERRIO changed how I revise, not just how much. My retention on exam day was the difference — I finally felt prepared instead of panicked.",
    name: "Feyisayo O.",
    role: "Mastermind (PERRIO)",
  },
  {
    quote:
      "Both programmes have the same DNA: practice before theory. That's rare, and it's why I recommend Mastermind Learning to every junior I mentor.",
    name: "Tobi K.",
    role: "Ansys Simulation Mastery",
  },
];

export default function HomePage() {
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden px-5 sm:px-8 -mt-16"
        style={{
          background: "radial-gradient(120% 100% at 50% -10%, #16304E 0%, #040A14 55%, #040A14 100%)",
          padding: "156px 0 120px",
        }}
      >
        <div
          className="blob animate-driftA"
          style={{ width: 460, height: 460, background: "#2B5483", top: -140, left: "6%", opacity: 0.35 }}
        />
        <div
          className="blob animate-driftB"
          style={{ width: 380, height: 380, background: "#3F6FA3", bottom: -160, right: "4%", opacity: 0.3 }}
        />
        <div className="max-w-6xl mx-auto relative text-center">
          {started && (
            <>
              <p className="animate-fadeUp text-navy-200 font-semibold text-sm uppercase tracking-wider mb-5" style={{ animationDelay: "0ms" }}>
                A home for structured learning programmes
              </p>
              <h1
                className="animate-fadeUp gradient-text font-display font-semibold leading-[1.08] mx-auto max-w-3xl"
                style={{ animationDelay: "80ms", fontSize: "clamp(38px, 6.4vw, 64px)" }}
              >
                Mastermind Learning
              </h1>
              <p className="animate-fadeUp mt-6 text-lg text-navy-200 max-w-xl mx-auto leading-relaxed" style={{ animationDelay: "160ms" }}>
                From engineering simulation to academic mastery — Mastermind Learning houses
                structured, practice-first programmes that turn effort into real results.
              </p>
              <div className="animate-fadeUp mt-9 flex flex-wrap gap-4 justify-center" style={{ animationDelay: "240ms" }}>
                <Link
                  href="/ansys-simulation-mastery"
                  className="focus-ring btn-press rounded-[9px] bg-white text-navy-950 font-bold px-8 py-4 text-[15px]"
                  style={{ boxShadow: "0 8px 24px -8px rgba(0,0,0,0.4)" }}
                >
                  Explore Ansys Simulation Mastery
                </Link>
                <Link
                  href="/mastermind"
                  className="focus-ring btn-press rounded-[9px] text-white font-medium px-8 py-4 text-[15px]"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.22)" }}
                >
                  Explore Mastermind
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* OUR PROGRAMMES */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Our programmes</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4 max-w-2xl">
            Two paths, one standard of rigor
          </h2>
          <p className="text-navy-500 max-w-2xl mb-14 leading-relaxed">
            Pick the programme that matches where you're headed. Each one has its own dedicated
            portal underneath — this is where you get to know it first.
          </p>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-6">
          {PROGRAMMES.map((p, i) => (
            <Reveal key={p.href} delay={i * 100}>
              <div className="hover-lift bg-white rounded-2xl border border-navy-100 p-8 h-full flex flex-col">
                <div
                  className="w-12 h-12 rounded-[12px] flex items-center justify-center mb-6 text-white"
                  style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)" }}
                >
                  {p.icon}
                </div>
                <p className="text-navy-500 font-semibold text-xs uppercase tracking-wide mb-2">{p.kicker}</p>
                <h3 className="font-display text-2xl font-semibold text-navy-950 mb-3">{p.title}</h3>
                <p className="text-navy-500 text-sm leading-relaxed mb-6 flex-1">{p.description}</p>
                <div className="flex gap-8 mb-7 pb-7 border-b border-navy-100">
                  {p.stats.map(([n, l]) => (
                    <div key={l}>
                      <p className="font-display text-2xl font-semibold text-navy-900">{n}</p>
                      <p className="text-xs text-navy-400">{l}</p>
                    </div>
                  ))}
                </div>
                <Link
                  href={p.href}
                  className="focus-ring btn-press inline-flex items-center gap-2 rounded-[9px] text-white font-semibold px-6 py-3 text-sm w-fit"
                  style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)", boxShadow: "0 8px 22px -8px rgba(30,63,102,0.6)" }}
                >
                  View programme
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WHY MASTERMIND LEARNING */}
      <section className="bg-navy-50 py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Why Mastermind Learning</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12 max-w-2xl">
              Built to be worth your time
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_PROPS.map((v, i) => (
              <Reveal key={v.title} delay={i * 70}>
                <div className="hover-lift bg-white rounded-2xl border border-navy-100 p-7 h-full">
                  <div
                    className="w-11 h-11 rounded-[10px] flex items-center justify-center mb-4 text-navy-700"
                    style={{ background: "#E4ECF6" }}
                  >
                    {v.icon}
                  </div>
                  <h3 className="font-bold text-navy-900 mb-1.5 text-sm">{v.title}</h3>
                  <p className="text-sm text-navy-500 leading-relaxed">{v.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">What students say</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12 max-w-2xl">
            Real results, across both programmes
          </h2>
        </Reveal>
        <div className="grid sm:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}>
              <div className="bg-white rounded-2xl border border-navy-100 p-7 h-full flex flex-col">
                <p className="text-navy-700 text-sm leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 pt-5 border-t border-navy-100">
                  <p className="font-semibold text-navy-950 text-sm">{t.name}</p>
                  <p className="text-navy-400 text-xs">{t.role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-24 text-center">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">
            Ready to find your programme?
          </h2>
          <p className="text-navy-500 max-w-xl mx-auto mb-8">
            Two structured paths, one standard of rigor. Explore either one in under a minute.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/ansys-simulation-mastery"
              className="focus-ring btn-press inline-block rounded-[9px] text-white font-bold px-9 py-4 text-[15px]"
              style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)", boxShadow: "0 10px 30px -10px rgba(30,63,102,0.7)" }}
            >
              Ansys Simulation Mastery
            </Link>
            <Link
              href="/mastermind"
              className="focus-ring btn-press inline-block rounded-[9px] text-navy-950 font-bold px-9 py-4 text-[15px] border-[1.5px] border-navy-200"
            >
              Mastermind (PERRIO)
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
