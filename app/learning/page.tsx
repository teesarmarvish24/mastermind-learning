import type { Metadata } from "next";
import Link from "next/link";
import Enquire from "@/components/Enquire";
import PageHero from "@/components/PageHero";
import Questions from "@/components/Questions";
import Rows from "@/components/Rows";
import { modules } from "@/lib/modules-data";
import { PERRIO } from "@/lib/site-config";
import photo from "@/public/photos/student-laptop.jpg";

export const metadata: Metadata = {
  title: "Online tutorials | Mastermind Learning",
  description: "Live online tutorials for school and university students, with recordings, notes, quizzes and answers in one account.",
  alternates: { canonical: "/learning" },
};

export default function LearningPage() {
  return (
    <>
      <PageHero name="Mastermind Learning" title="Online tutorials for school and university students" text="Live classes by video, all year round. Everything from each class is kept in your account, so you can go over it again before an exam." photo={photo} alt="A man smiling as he works on a laptop at a kitchen table">
        <a href="#tutoring" className="btn btn-navy focus-ring">Ask about tutorials</a><Link href="/login" className="btn btn-plain focus-ring">Student log in</Link>
      </PageHero>

      <Rows title="What’s in your account" text="You get access when your tutor sends you a join link." items={[
        ["Class timetable", "Your next live class, the link to join it, and a button that adds it to your phone’s calendar."],
        ["Lessons", "Recordings, notes, slides and past questions for each topic, in order. Your place is remembered."],
        ["Quizzes", "Short tests marked straight away, with the reason for each answer."],
        ["Questions", "Ask about any lesson. Your tutor’s reply appears beneath it."],
        ["Your own notes", "Private notes beside each lesson. Nobody else can read them."],
      ]} />

      <Rows title="Free study tools" text="No account needed." items={[
        ["Study planner", "Enter your exams and topics. You get a timetable that brings each topic back until you remember it.", "/learning/planner"],
        ["Grade calculator", "Work out your GPA and CGPA, and the average you need to reach your target class.", "/learning/grades"],
      ]} />

      <Enquire id="tutoring" kind="tutoring" title="Ask about tutorials" text="Tell us your year and what you need help with. We’ll reply by email with how it works." />

      <Rows title={PERRIO.title} text={PERRIO.open ? "A course on how to study. Open now." : "A course on how to study. Coming soon."} items={modules.map((m) => [m.title, m.intro] as const)} />

      <section className="wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
        <h2 className="title-mid">Questions students ask</h2>
        <Questions items={[
          ["How do I join a tutorial?", "Your tutor sends you a private link. Open it, create an account, and the course appears under your tutorials."],
          ["What if I miss a live class?", "Open the lesson in your account and go through the recording and notes there. You can ask a question under it."],
          ["What do I need?", "A phone or computer and an internet connection. There is nothing to install for the lessons themselves."],
          ["When does the study course open?", PERRIO.open ? "It is open now. Create an account to start." : "There is no date yet. Send us a message and we’ll tell you when it opens."],
        ]} />
      </section>
    </>
  );
}
