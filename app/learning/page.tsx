import type { Metadata } from "next";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import PlanSteps from "@/components/PlanSteps";
import Questions from "@/components/Questions";
import SampleQuiz from "@/components/SampleQuiz";
import Steps from "@/components/Steps";
import equations from "@/public/photos/equations.jpg";
import lesson from "@/public/photos/online-lesson.jpg";
import laptop from "@/public/photos/student-laptop.jpg";
import pair from "@/public/photos/two-students.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mastermind Learning: online tutorials for 300 to 500 level" },
  description: "Live online tutorials for 300, 400 and 500 level university students, with recordings, notes, quizzes and answers in one account.",
  alternates: { canonical: "/learning" },
};

// How far apart the planner puts the reviews of one topic
const REVIEWS = [0, 1, 4, 11];
const TOOLS = [
  { name: "Study planner", href: "/learning/planner", text: "Enter your exams and topics. Each topic comes back just before you would forget it.", sketch: <div className="grid grid-cols-7 gap-1.5 w-full max-w-[15rem]">{Array.from({ length: 14 }, (_, i) => <span key={i} className={`aspect-square rounded-md ${REVIEWS.includes(i) ? "bg-flame" : "bg-white/10"}`} />)}</div> },
  { name: "Flashcards", href: "/learning/flashcards", text: "Paste your notes and turn them into cards. You only see the ones that are due.", sketch: <div className="relative w-52 h-32"><span className="absolute inset-0 rounded-xl bg-navy-600 rotate-6" /><span className="absolute inset-0 rounded-xl bg-white text-navy-950 -rotate-3 grid place-items-center font-display text-2xl">τ = T r ÷ J</span></div> },
  { name: "Grade calculator", href: "/learning/grades", text: "Work out your GPA and CGPA, and the average you need for the class you want.", sketch: <p className="flex items-end gap-2 font-display">{[["A", 5], ["B", 4], ["A", 5], ["C", 3]].map(([g, p], i) => <span key={i} className={`w-11 grid place-items-center rounded-t-md text-xl ${g === "A" ? "bg-flame text-navy-950" : "bg-white/15"}`} style={{ height: `${Number(p) * 1.6}rem` }}>{g}</span>)}</p> },
];

export default function LearningPage() {
  return (
    <>
      <section className="on-navy relative overflow-hidden">
        <div aria-hidden="true" className="chalk-lines absolute inset-0" />
        <div className="wrap relative pt-12 lg:pt-16 pb-16 lg:pb-20">
          <h1 className="title-hero max-w-[16ch] lg:max-w-none">Finish your degree strong</h1>
          <div className="grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 mt-7 lg:mt-10 items-start">
            <div><p className="text-xl leading-relaxed text-navy-100 max-w-[32rem]">Live online tutorials for 300, 400 and 500 level students. Each class stays in your account, so you can go over it again before the exam.</p>
              <div className="flex flex-wrap gap-3 mt-8"><Link href="/learning/signup" className="btn focus-ring">Create a free account</Link><a href="#how" className="btn btn-plain focus-ring">See how it works</a></div></div>
            <SampleQuiz />
          </div>
        </div>
      </section>

      <div id="how"><Steps label="How the tutorials work" items={[
        { title: "Join the class live", text: "Your timetable shows the next class and the link to it. One tap adds it to your phone’s calendar.", photo: lesson, alt: "A student taking notes during a video lesson on a laptop", at: "40% 50%" },
        { title: "Go over it again", text: "Recordings, notes, slides and past questions sit together under each topic. Your place is remembered.", photo: laptop, alt: "A man smiling as he works on a laptop at a kitchen table" },
        { title: "Test yourself", text: "Short quizzes are marked straight away, with the reason for each answer.", photo: equations, alt: "A woman writing the equations of fluid flow on a screen" },
        { title: "Ask when you’re stuck", text: "Write a question under any lesson. Your tutor’s reply appears beneath it, and your own notes stay private.", photo: pair, alt: "Two students reading a notebook together outdoors" },
      ]} /></div>

      <section id="tools" className="wrap py-16 lg:py-24 scroll-mt-16">
        <h2 className="title-big">Study tools, free for everyone</h2><p className="text-lg text-navy-800 mt-4 mb-10 max-w-[36rem]">No account needed. What you type stays on your own device.</p>
        <ul className="grid lg:grid-cols-3 gap-4">
          {TOOLS.map((t) => <li key={t.name} className="on-navy relative rounded-xl overflow-hidden flex flex-col"><div aria-hidden="true" className="h-56 grid place-items-center chalk-lines">{t.sketch}</div><div className="p-6 sm:p-8 pt-6"><h3 className="title-mid"><Link href={t.href} className="focus-ring after:absolute after:inset-0 hover:underline underline-offset-8 decoration-flame">{t.name}</Link></h3><p className="text-lg text-navy-100 mt-3">{t.text}</p></div></li>)}
        </ul>
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="title-big max-w-[18ch] mb-10">Start free, move up when you’re ready</h2>
        <PlanSteps site="learning" />
      </section>

      <section className="wrap py-16 lg:py-24 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-big">Questions students ask</h2>
        <Questions items={[
          ["How do I join a tutorial?", "Create a free account to see the courses. When you want the full lessons, ask for Basic or Premium Pro. If your tutor sent you a private link, open it and your plan is set for you."],
          ["What does a plan cost?", "Ask for the plan you want and we’ll email you the price and how to pay. You are not charged on this site."],
          ["What if I miss a live class?", "Open the lesson in your account and go through the recording and notes there. On Basic and above you can ask a question under it."],
          ["What do I need?", "A phone or computer and an internet connection. There is nothing to install."],
        ]} />
      </section>

      <Enquire kind="tutoring" title="Ask about tutorials" text="Tell us your year and what you need help with. We’ll reply by email with how it works." />
    </>
  );
}
