"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { modules } from "@/lib/modules-data";
import { PERRIO } from "@/lib/site-config";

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

function useCountUp(target: number, duration = 1200, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf: number;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);
  return val;
}

const FAQS = [
  {
    q: "Who is Mastermind (PERRIO) for?",
    a: "University students who are already putting in the hours but not seeing it convert into grades or retention — anyone who wants a real system instead of more willpower.",
  },
  {
    q: "Do I need any prior experience with study techniques?",
    a: "No. The programme starts with a Foundation module that shifts your mindset before introducing any technique, so you don't need to already know what active recall or spaced retrieval are.",
  },
  {
    q: "How long does the programme take?",
    a: "Five structured modules, designed to be worked through at your own pace — most students complete the full system within a few weeks of consistent, short sessions.",
  },
  {
    q: "Is it free to start?",
    a: PERRIO.open
      ? "Yes — you can create a free account and start Module 0 (Foundation) in under two minutes."
      : "The course is not open yet. Send us a message and we will tell you when it is.",
  },
];

export default function MastermindProgrammePage() {

  const [statsRef, statsVisible] = useReveal();
  const s250 = useCountUp(250, 1400, statsVisible);
  const s70 = useCountUp(70, 1400, statsVisible);
  const s5 = useCountUp(5, 1000, statsVisible);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openModule, setOpenModule] = useState<number | null>(null);

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden px-5 sm:px-8 -mt-16"
        style={{
          background: "radial-gradient(120% 100% at 50% -10%, #16304E 0%, #040A14 55%, #040A14 100%)",
          paddingBlock: "156px 110px",
        }}
      >
        <div className="blob animate-driftA" style={{ width: 420, height: 420, background: "#2B5483", top: -120, left: "8%", opacity: 0.35 }} />
        <div className="blob animate-driftB" style={{ width: 360, height: 360, background: "#3F6FA3", bottom: -140, right: "6%", opacity: 0.3 }} />
        <div className="max-w-6xl mx-auto relative">
          <p className="animate-fadeUp text-navy-200 font-semibold text-sm uppercase tracking-wider mb-5" style={{ animationDelay: "0ms" }}>
            Mastermind Learning — for university students
          </p>
          <h1
            className="animate-fadeUp gradient-text font-display font-semibold leading-[1.08] max-w-3xl"
            style={{ animationDelay: "80ms", fontSize: "clamp(38px, 6.4vw, 64px)" }}
          >
            Study smarter.
            <br />
            Feel the change.
          </h1>
          <p className="animate-fadeUp mt-6 text-lg text-navy-200 max-w-xl leading-relaxed" style={{ animationDelay: "160ms" }}>
            Guided tutorials with course materials and videos in one place, and a practice-first
            course on how to study.
          </p>
          <div className="animate-fadeUp mt-9 flex flex-wrap gap-4" style={{ animationDelay: "240ms" }}>
            <Link
              href={PERRIO.open ? "/signup" : "/contact"}
              className="focus-ring btn-press rounded-[9px] bg-white text-navy-950 font-bold px-8 py-4 text-[15px]"
              style={{ boxShadow: "0 8px 24px -8px rgba(0,0,0,0.4)" }}
            >
              {PERRIO.open ? "Start learning free" : "Ask about tutorials"}
            </Link>
            <Link
              href="/login"
              className="focus-ring btn-press rounded-[9px] text-white font-medium px-8 py-4 text-[15px]"
              style={{ background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.22)" }}
            >
              Already enrolled — log in
            </Link>
          </div>
        </div>
      </section>

      {/* TWO SECTIONS */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-20 grid md:grid-cols-5 gap-10">
        <div className="md:col-span-3">
          <h2 className="font-display text-3xl font-semibold text-navy-950 mb-3">Tutorials</h2>
          <p className="text-navy-600 leading-relaxed max-w-xl mb-4">
            For enrolled students. Each course keeps its lessons, notes, files and videos together, so you can go back over a class whenever you need to.
          </p>
          <Link href="/tutorials" className="focus-ring font-semibold text-navy-800 underline">Open my tutorials</Link>
        </div>
        <div className="md:col-span-2 md:border-l border-navy-100 md:pl-10">
          <h2 className="font-display text-2xl font-semibold text-navy-950 mb-3">{PERRIO.title}</h2>
          <p className="text-navy-600 leading-relaxed">{PERRIO.open ? "Five self-paced modules on the PERRIO method." : "Coming soon. Five self-paced modules on the PERRIO method."}</p>
        </div>
      </section>

      {/* STATS */}
      <section ref={statsRef} className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            [`${s250}+`, "Students already in the Mastermind community, built since year one of teaching this in person."],
            [`${s70}%`, "Of new information is typically forgotten within 24 hours without the right retrieval system."],
            [`${s5}`, "Structured modules — a foundation, three pillars, and the system that ties them together."],
          ].map(([n, d], i) => (
            <div key={i} className={`reveal ${statsVisible ? "visible" : ""}`} style={{ transitionDelay: `${i * 100}ms` }}>
              <p className="font-display text-[42px] font-semibold text-navy-900">{n}</p>
              <p className="mt-2 text-navy-500 text-sm leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MODULE BREAKDOWN */}
      <section className="bg-navy-50 py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">The framework</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">The PERRIO Learning System</h2>
            <p className="text-navy-500 max-w-2xl mb-12 leading-relaxed">
              Five stages that cover every dimension of effective learning, taught through a
              practice-first method — you do the technique before you read the theory.
            </p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((m, i) => (
              <Reveal key={m.slug} delay={i * 70}>
                <div className="hover-lift bg-white rounded-2xl border border-navy-100 p-7 h-full">
                  <div
                    className="w-[42px] h-[42px] rounded-[10px] font-display font-bold flex items-center justify-center mb-4 text-white"
                    style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)" }}
                  >
                    {m.number}
                  </div>
                  <p className="text-xs font-semibold text-navy-500 uppercase tracking-wide mb-1">{m.stage}</p>
                  <h3 className="font-bold text-navy-900 mb-1.5">{m.title}</h3>
                  <p className="text-sm text-navy-500 leading-relaxed">{m.intro}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CURRICULUM ACCORDION */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Curriculum, in detail</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12">What each module covers</h2>
        </Reveal>
        <div className="space-y-3">
          {modules.map((m, i) => {
            const open = openModule === i;
            return (
              <Reveal key={m.slug} delay={i * 40}>
                <div className="rounded-2xl border border-navy-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenModule(open ? null : i)}
                    aria-expanded={open}
                    className="focus-ring w-full flex items-center justify-between gap-4 px-6 py-5 text-left bg-white hover:bg-navy-50 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-semibold text-navy-500 uppercase tracking-wide mb-1">{m.stage}</p>
                      <p className="font-bold text-navy-950">{m.title}</p>
                    </div>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className={`shrink-0 transition-transform duration-200 text-navy-500 ${open ? "rotate-180" : ""}`}
                    >
                      <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {open && (
                    <div className="px-6 pb-6 pt-1 bg-white">
                      <p className="text-sm text-navy-500 leading-relaxed">{m.concept}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-navy-50 py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">FAQ</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12">Common questions</h2>
          </Reveal>
          <div className="space-y-3">
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={f.q} delay={i * 50}>
                  <div className="rounded-2xl border border-navy-100 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="focus-ring w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <p className="font-semibold text-navy-950 text-sm">{f.q}</p>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        className={`shrink-0 transition-transform duration-200 text-navy-500 ${open ? "rotate-180" : ""}`}
                      >
                        <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {open && (
                      <div className="px-6 pb-5 pt-0">
                        <p className="text-sm text-navy-500 leading-relaxed">{f.a}</p>
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">
            Your next study session can be different.
          </h2>
          <p className="text-navy-500 max-w-xl mx-auto mb-8">
            {PERRIO.open
              ? "Create your free account and start Module 0 in under two minutes."
              : "Tell us what you are studying and we will explain how the tutorials work."}
          </p>
          <Link
            href={PERRIO.open ? "/signup" : "/contact"}
            className="focus-ring btn-press inline-block rounded-[9px] text-white font-bold px-9 py-4 text-[15px]"
            style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)", boxShadow: "0 10px 30px -10px rgba(30,63,102,0.7)" }}
          >
            {PERRIO.open ? "Join Mastermind" : "Send a message"}
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
