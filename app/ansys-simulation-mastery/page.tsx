"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ANSYS_LMS_LOGIN_URL, ANSYS_LMS_REQUEST_ACCESS_URL } from "@/lib/site-config";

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

const MODULES = [
  {
    tag: "Module 1",
    title: "FEA — Finite Element Analysis",
    description:
      "Structural simulation from first principles — meshing, boundary conditions, static and dynamic analysis, and how to read results with engineering judgment, not just a stress-plot color scale.",
  },
  {
    tag: "Module 2",
    title: "CFD — Computational Fluid Dynamics",
    description:
      "Fluid flow, heat transfer, and turbulence modelling in Ansys Fluent — setting up a simulation that actually converges, and interpreting results that hold up under scrutiny.",
  },
  {
    tag: "Module 3",
    title: "Advanced FEA / Computational Solid Mechanics",
    description:
      "Nonlinear materials, contact, large deformation, and fatigue — the depth that separates a student who can run Ansys from an engineer who can trust its output.",
  },
];

const CURRICULUM = [
  {
    q: "How the programme is structured",
    a: "Three modules — FEA, CFD, and Advanced FEA / Computational Solid Mechanics — delivered as live and recorded classes inside the LMS, with hands-on Ansys exercises after every session, not just theory slides.",
  },
  {
    q: "Assessments & grading",
    a: "Each module includes assessments mixing auto-graded and instructor-graded questions, with scheduled open/close windows so pacing stays consistent across the cohort.",
  },
  {
    q: "Recordings & pacing",
    a: "Every live class is recorded and uploaded to your dashboard, organized by module, so you can revisit any session at your own pace.",
  },
  {
    q: "Support",
    a: "A dedicated WhatsApp group for live Q&A with instructors and fellow students, alongside direct access to admin support inside the LMS.",
  },
];

const FAQS = [
  {
    q: "Do I need prior Ansys experience?",
    a: "No — the FEA module starts from first principles. What helps is a basic engineering mechanics background (final-year undergraduate level or above).",
  },
  {
    q: "Is this a self-paced course or a cohort?",
    a: "Cohort-based, with live classes and scheduled assessments — this keeps the pace real and gives you direct access to instructors, not just a video library.",
  },
  {
    q: "How do I get access?",
    a: "You submit a Request Access form. Once your enrolment is confirmed, you're approved and sent an invite link to set your own password and log in.",
  },
  {
    q: "Is there a certificate at the end?",
    a: "Yes — a completion record covering all three modules, useful for your CV, LinkedIn, and portfolio.",
  },
];

const STEPS = [
  { n: "01", title: "Request access", d: "Fill the public request-access form on the LMS — takes under two minutes." },
  { n: "02", title: "Get approved", d: "Once your enrolment is confirmed, you're approved and emailed an invite to set your password." },
  { n: "03", title: "Attend & practice", d: "Join live classes across FEA, CFD, and Advanced FEA, with hands-on exercises after every session." },
  { n: "04", title: "Assess & complete", d: "Work through scheduled assessments per module and finish with a completion record." },
];

export default function AnsysProgrammePage() {
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);
  const [openCurriculum, setOpenCurriculum] = useState<number | null>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden px-5 sm:px-8 -mt-16"
        style={{
          background: "radial-gradient(120% 100% at 50% -10%, #16304E 0%, #040A14 55%, #040A14 100%)",
          padding: "156px 0 110px",
        }}
      >
        <div className="blob animate-driftA" style={{ width: 420, height: 420, background: "#2B5483", top: -120, left: "8%", opacity: 0.35 }} />
        <div className="blob animate-driftB" style={{ width: 360, height: 360, background: "#3F6FA3", bottom: -140, right: "6%", opacity: 0.3 }} />
        <div className="max-w-6xl mx-auto relative">
          {started && (
            <>
              <p className="animate-fadeUp text-navy-200 font-semibold text-sm uppercase tracking-wider mb-5" style={{ animationDelay: "0ms" }}>
                Powered by Mastermind Learning
              </p>
              <h1
                className="animate-fadeUp gradient-text font-display font-semibold leading-[1.1] max-w-3xl"
                style={{ animationDelay: "80ms", fontSize: "clamp(34px, 5.6vw, 56px)" }}
              >
                Master Structural, Fluid &amp; Computational Solid Mechanics Simulation
              </h1>
              <p className="animate-fadeUp mt-6 text-lg text-navy-200 max-w-xl leading-relaxed" style={{ animationDelay: "160ms" }}>
                A closed, cohort-based programme in Ansys FEA, CFD, and Advanced FEA / Computational
                Solid Mechanics — for engineering students and professionals who want to run
                simulations they can actually trust.
              </p>
              <div className="animate-fadeUp mt-9 flex flex-wrap gap-4" style={{ animationDelay: "240ms" }}>
                <a
                  href={ANSYS_LMS_REQUEST_ACCESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring btn-press rounded-[9px] bg-white text-navy-950 font-bold px-8 py-4 text-[15px]"
                  style={{ boxShadow: "0 8px 24px -8px rgba(0,0,0,0.4)" }}
                >
                  Request access
                </a>
                <a
                  href={ANSYS_LMS_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring btn-press rounded-[9px] text-white font-medium px-8 py-4 text-[15px]"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.22)" }}
                >
                  Already enrolled — log in
                </a>
              </div>
            </>
          )}
        </div>
      </section>

      {/* MODULE BREAKDOWN */}
      <section className="bg-navy-50 py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">The programme</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">Three simulation domains</h2>
            <p className="text-navy-500 max-w-2xl mb-12 leading-relaxed">
              Each module builds toward genuine simulation competence — not just knowing which
              buttons to click, but why the result on screen should (or shouldn't) be trusted.
            </p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULES.map((m, i) => (
              <Reveal key={m.title} delay={i * 90}>
                <div className="hover-lift bg-white rounded-2xl border border-navy-100 p-7 h-full">
                  <p className="text-xs font-semibold text-navy-500 uppercase tracking-wide mb-3">{m.tag}</p>
                  <h3 className="font-display font-bold text-navy-950 mb-2 text-lg">{m.title}</h3>
                  <p className="text-sm text-navy-500 leading-relaxed">{m.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">How it works</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12">From request to completion</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <div className="h-full">
                <p className="font-display text-3xl font-semibold text-navy-200 mb-3">{s.n}</p>
                <h3 className="font-bold text-navy-950 mb-1.5 text-sm">{s.title}</h3>
                <p className="text-sm text-navy-500 leading-relaxed">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CURRICULUM ACCORDION */}
      <section className="bg-navy-50 py-24">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">Curriculum</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12">What's inside the LMS</h2>
          </Reveal>
          <div className="space-y-3">
            {CURRICULUM.map((c, i) => {
              const open = openCurriculum === i;
              return (
                <Reveal key={c.q} delay={i * 50}>
                  <div className="rounded-2xl border border-navy-100 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenCurriculum(open ? null : i)}
                      aria-expanded={open}
                      className="focus-ring w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <p className="font-semibold text-navy-950 text-sm">{c.q}</p>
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
                        <p className="text-sm text-navy-500 leading-relaxed">{c.a}</p>
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-24">
        <Reveal>
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-3">FAQ</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-12">Common questions</h2>
        </Reveal>
        <div className="space-y-3">
          {FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <Reveal key={f.q} delay={i * 50}>
                <div className="rounded-2xl border border-navy-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    className="focus-ring w-full flex items-center justify-between gap-4 px-6 py-5 text-left bg-white hover:bg-navy-50 transition-colors"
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
                    <div className="px-6 pb-5 pt-0 bg-white">
                      <p className="text-sm text-navy-500 leading-relaxed">{f.a}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-24 text-center">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">
            Ready to run simulations you can trust?
          </h2>
          <p className="text-navy-500 max-w-xl mx-auto mb-8">
            Request access and you'll hear back once your enrolment is confirmed.
          </p>
          <a
            href={ANSYS_LMS_REQUEST_ACCESS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring btn-press inline-block rounded-[9px] text-white font-bold px-9 py-4 text-[15px]"
            style={{ background: "linear-gradient(135deg, #1E3F66, #040A14)", boxShadow: "0 10px 30px -10px rgba(30,63,102,0.7)" }}
          >
            Request access
          </a>
        </Reveal>
      </section>
    </div>
  );
}
