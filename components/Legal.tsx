import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-config";
import { SITES, type Site } from "@/lib/sites";

type Part = [title: string, text: string, only?: readonly Site[]];
const SCHOOLS = ["learning", "simulation-mastery"] as const;
/** Each organisation shows only the parts that are about it. The parent shows everything. */
const PRIVACY: Part[] = [
  ["When you send a message", "We store the name, email, phone number and answers you type, the page you sent them from, and the time. We use them to reply to you."],
  ["When you have a student account", "We store your name, email, the courses you open, your plan, the lessons you finish and the time you spend in them, your quiz and assessment answers and marks, your questions and your private notes. Your tutor can see all of these except your private notes, which their account cannot open. When a question you asked is answered, other students on the course can read the question and the answer, without your name.", SCHOOLS],
  ["When you have a business account", "We store your business name, what you sell, your growth stage, your diagnosis answers, your checklist, the messages between you and us, and your meetings. ScaleUp can read all of it, so that we can help.", ["scaleup"]],
  ["When you ask for a plan", "We store the plan you chose, your phone number if you give it, and what you write in the request. We use them to confirm your payment and open your plan. Payments are not taken on this site.", [...SCHOOLS, "scaleup"]],
  ["When you use the free tools", "What you type into the study planner, flashcards and grade calculator stays on your own device. So do assessment answers you have not sent yet.", ["learning"]],
  ["When you use the free tools", "What you type into the invoice maker stays on your own device. So do diagnosis answers you have not saved yet. The other tools work on the page and store nothing.", ["scaleup"]],
  ["When you use the calculators", "They work on the page and store nothing. Assessment answers you have not sent yet stay on your own device.", ["simulation-mastery"]],
  ["Emails from us", "We email you when something happens in your account, such as an answer to your question. Those emails do not repeat what you wrote."],
  ["Cookies", "We use cookies only to keep you logged in. There are no advertising or tracking cookies. Lesson videos are played from YouTube, Vimeo or Google Drive, which may set their own."],
  ["Who holds the data", "Our database is run by Supabase and our website by Vercel. Emails go out through Google. We do not sell your details to anyone."],
  ["How long we keep it", "We keep messages and accounts until you ask us to delete them, or until we no longer need them to help you."],
  ["Seeing or removing your details", "Write to us and we’ll send you what we hold, correct it or delete it."],
];
const TERMS: Part[] = [
  ["What this site is", "Mastermind Solutions runs Mastermind Learning, Mastermind ScaleUp and Mastermind Simulation Mastery. This site explains what each one does and lets you reach them.", ["solutions"]],
  ["Your account", "Use your real name and keep your password to yourself. One account is for one person or one business."],
  ["Lessons and files", "Lessons, recordings, notes and assessments are for the student whose account opened them. Please don’t copy, sell or share them.", SCHOOLS],
  ["Meetings", "Please give up a meeting you can’t come to, so another business can use the time. We may have to move a meeting, and we will tell you if we do.", ["scaleup"]],
  ["Plans and payment", "No payment is taken on this site. When you ask for a plan, we tell you the price first. Your plan opens after we confirm your payment.", [...SCHOOLS, "scaleup"]],
  ["The free tools", "The tools give estimates to help you learn and plan. Don’t use them as the only check for real engineering work, or for an important decision."],
  ["Fair use", "Don’t try to open other people’s accounts, send junk messages or disturb the site. We may close an account that does."],
];

function Page({ title, parts, site, other }: { title: string; parts: Part[]; site: Site; other: [string, string] }) {
  const base = site === "solutions" ? "" : SITES[site].home;
  return (
    <div className="wrap py-12 lg:py-20">
      <h1 className="title-page">{title}</h1>
      <div className="panel mt-8 max-w-[52rem] space-y-9">
        {parts.filter(([, , only]) => !only || site === "solutions" || only.includes(site)).map(([name, text]) => <section key={text}><h2 className="title-small">{name}</h2><p className="text-lg leading-relaxed mt-2">{text}</p></section>)}
        <p className="text-lg">{CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring plain-link">{CONTACT_EMAIL}</a> : <Link href={`${base || "/"}#enquire`} className="focus-ring plain-link">Write to us</Link>}, or read our <Link href={`${base}/${other[1]}`} className="focus-ring plain-link">{other[0]}</Link>.</p>
      </div>
    </div>
  );
}
export const Privacy = ({ site }: { site: Site }) => <Page title="Privacy" parts={PRIVACY} site={site} other={["terms", "terms"]} />;
export const Terms = ({ site }: { site: Site }) => <Page title="Terms" parts={TERMS} site={site} other={["privacy page", "privacy"]} />;
