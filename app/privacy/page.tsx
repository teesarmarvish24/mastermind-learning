import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Privacy | Mastermind Solutions", description: "What this website stores about you, why, and how to have it removed.", alternates: { canonical: "/privacy" } };

const PARTS: [string, string[]][] = [
  ["When you send a message", ["We store the name, email, phone number and answers you type, the page you sent them from, and the time. We use them to reply to you."]],
  ["When you have a student account", ["We store your name, email, the courses you joined, your plan, the lessons you finish and the time you spend in them, your quiz and assessment answers and marks, your questions and your private notes. Your tutor can see your name, email, plan, progress, time, answers, marks and questions. Your tutor’s account cannot open your private notes.", "When a question you asked is answered, other students on the course can read the question and the answer, without your name."]],
  ["When you ask for a plan", ["We store the plan you chose, your phone number if you give it, and what you write in the request. We use them to confirm your payment and open your plan. Payments are not taken on this site."]],
  ["When you have a business account", ["We store your business name, what you sell, your diagnosis answers, your to-do list and, on Basic and above, the orders you add. ScaleUp can read your diagnosis and to-do list. The ScaleUp account cannot open your orders.", "Your orders hold your own customers’ names, phone numbers and addresses. Add only what you need, and tell them if they ask."]],
  ["When you use the free tools", ["What you type into the study planner and grade calculator stays on your own device. So do assessment and diagnosis answers you have not sent yet. The other tools work on the page and store nothing."]],
  ["Cookies", ["We use cookies only to keep you logged in. There are no advertising or tracking cookies. Lesson videos are played from YouTube, Vimeo or Google Drive, which may set their own."]],
  ["Who holds the data", ["Our database is run by Supabase and our website by Vercel. We do not sell your details to anyone."]],
  ["How long we keep it", ["We keep messages and accounts until you ask us to delete them, or until we no longer need them to help you."]],
  ["Seeing or removing your details", ["Write to us and we’ll send you what we hold, correct it or delete it."]],
];

export default function PrivacyPage() {
  return (
    <div className="wrap py-12 lg:py-20">
      <h1 className="title-page">Privacy</h1>
      <div className="panel mt-8 max-w-[52rem] space-y-9">
        {PARTS.map(([title, lines]) => <section key={title}><h2 className="title-small">{title}</h2>{lines.map((l) => <p key={l} className="text-lg leading-relaxed mt-2">{l}</p>)}</section>)}
        <p className="text-lg">{CONTACT_EMAIL ? <>Email: <a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link">{CONTACT_EMAIL}</a></> : <Link href="/contact" className="focus-ring plain-link">Write to us</Link>}</p>
      </div>
    </div>
  );
}
