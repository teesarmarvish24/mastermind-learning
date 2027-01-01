import type { Metadata } from "next";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import PageHero from "@/components/PageHero";
import Questions from "@/components/Questions";
import Rows from "@/components/Rows";
import { modules } from "@/lib/modules-data";
import { PERRIO } from "@/lib/site-config";
import SampleQuiz from "@/components/SampleQuiz";
import Steps from "@/components/Steps";
import equations from "@/public/photos/equations.jpg";
import lesson from "@/public/photos/online-lesson.jpg";
import laptop from "@/public/photos/student-laptop.jpg";
import pair from "@/public/photos/two-students.jpg";

export const metadata: Metadata = {
  title: "Online tutorials | Mastermind Learning",
  description: "Live online tutorials for 300, 400 and 500 level university students, with recordings, notes, quizzes and answers in one account.",
  alternates: { canonical: "/learning" },
};

export default function LearningPage() {
  return (
    <>
      <PageHero stage="book" title={<>Online tutorials for <em>300 to 500 level</em></>} text="Live classes by video for university students in years 3, 4 and 5. Everything from each class stays in your account for when you revise.">
        <a href="#tutoring" className="btn focus-ring">Ask about tutorials</a><Link href="/login" className="btn btn-plain focus-ring">Student log in</Link>
      </PageHero>

      <Steps label="How the tutorials work" items={[
        { title: "Join the class live", text: "Your timetable shows the next class and the link to it. One tap adds it to your phone’s calendar.", photo: lesson, alt: "A student taking notes during a video lesson on a laptop", at: "40% 50%" },
        { title: "Go over it again", text: "Recordings, notes, slides and past questions sit together under each topic. Your place is remembered.", photo: laptop, alt: "A man smiling as he works on a laptop at a kitchen table" },
        { title: "Test yourself", text: "Short quizzes are marked straight away, with the reason for each answer.", photo: equations, alt: "A woman writing the equations of fluid flow on a screen" },
        { title: "Ask when you’re stuck", text: "Write a question under any lesson. Your tutor’s reply appears beneath it, and your own notes stay private.", photo: pair, alt: "Two students reading a notebook together outdoors" },
      ]} />

      <SampleQuiz />

      <Rows title="Free study tools" text="No account needed." items={[
        ["Study planner", "Enter your exams and topics. You get a timetable that brings each topic back until you remember it.", "/learning/planner"],
        ["Grade calculator", "Work out your GPA and CGPA, and the average you need to reach your target class.", "/learning/grades"],
      ]} />

      <Enquire id="tutoring" kind="tutoring" title="Ask about tutorials" text="Tell us your year and what you need help with. We’ll reply by email with how it works." />

      <Rows id="study-course" title={PERRIO.title} text={PERRIO.open ? "A course on how to study. Open now." : "A course on how to study. Coming soon."} items={modules.map((m) => [m.title, m.intro] as const)} />

      <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-big">Questions students ask</h2>
        <Questions items={[
          ["How do I join a tutorial?", "Your tutor sends you a private link. Open it, create an account, and the course appears under your tutorials."],
          ["Who are the tutorials for?", "University students in 300, 400 and 500 level."],
          ["What if I miss a live class?", "Open the lesson in your account and go through the recording and notes there. You can ask a question under it."],
          ["What do I need?", "A phone or computer and an internet connection. There is nothing to install for the lessons themselves."],
          ["When does the study course open?", PERRIO.open ? "It is open now. Create an account to start." : "There is no date yet. Send us a message and we’ll tell you when it opens."],
        ]} />
      </section>
    </>
  );
}
