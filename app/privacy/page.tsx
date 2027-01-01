import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = { title: "Privacy | Mastermind Solutions", description: "What this website stores about you, why, and how to have it removed.", alternates: { canonical: "/privacy" } };

const PARTS: [string, string[]][] = [
  ["When you send a message", ["We store the name, email, phone number and answers you type, the page you sent them from, and the time. We use them to reply to you."]],
  ["When you have a student account", ["We store your name, email, the courses you joined, the lessons you finish, your quiz marks, your questions and your private notes. Your tutor can see your name, email, progress, marks and questions. Your tutor’s account cannot open your private notes.", "When a question you asked is answered, other students on the course can read the question and the answer, without your name."]],
  ["When you use the free tools", ["What you type into the study planner and grade calculator stays on your own device. The other tools work on the page and store nothing."]],
  ["Cookies", ["We use cookies only to keep you logged in. There are no advertising or tracking cookies. Lesson videos are played from YouTube, Vimeo or Google Drive, which may set their own."]],
  ["Who holds the data", ["Our database is run by Supabase and our website by Vercel. We do not sell your details to anyone."]],
  ["Seeing or removing your details", ["Write to us and we’ll send you what we hold, correct it or delete it."]],
];

export default function PrivacyPage() {
  return (
    <div className="wrap py-12 lg:py-20">
      <h1 className="title-page">Privacy</h1>
      <div className="panel mt-8 max-w-[52rem] space-y-9">
        {PARTS.map(([title, lines]) => <section key={title}><h2 className="title-small">{title}</h2>{lines.map((l) => <p key={l} className="text-lg leading-relaxed mt-2">{l}</p>)}</section>)}
        <p className="text-lg">Email: <a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link">{CONTACT_EMAIL}</a></p>
      </div>
    </div>
  );
}
