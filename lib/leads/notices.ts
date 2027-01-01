import { showTime } from "../days";
import { orgFor, SITES, type Programme } from "../sites";

/** A short email about something in an account. It never repeats what anyone wrote: the person logs in to read it. */
export type Notice = { template: string; programme: Programme; at?: string };
const WORDS: Record<string, (at: string) => [subject: string, text: string, page: string]> = {
  // To the owner
  question_asked: () => ["A student asked a question", "A student is waiting for an answer.", "/manage"],
  plan_asked: () => ["Someone asked for a plan", "Approve the request once they have paid.", "/manage"],
  message_sent: () => ["A business wrote to you", "A business is waiting for a reply.", "/manage"],
  meeting_booked: (at) => [`Meeting booked: ${at}`, `A business booked your time on ${at} (Lagos time).`, "/manage/meetings"],
  meeting_freed: (at) => [`Meeting given up: ${at}`, `A business gave up its meeting on ${at} (Lagos time). The time is open again.`, "/manage/meetings"],
  // To the person
  question_answered: () => ["Your question has an answer", "Your tutor has answered a question you asked.", "/portal"],
  plan_opened: () => ["Your plan is open", "We have confirmed your plan. Everything in it is ready in your account.", "/portal"],
  message_answered: () => ["ScaleUp has replied to you", "There is a new message for you in your account.", "/portal/questions"],
  meeting_yours: (at) => [`Your meeting: ${at}`, `Your meeting with us is on ${at} (Lagos time). The link to join is in your account.`, "/portal/meetings"],
  meeting_off: (at) => [`Meeting cancelled: ${at}`, `We have to cancel our meeting on ${at} (Lagos time). We are sorry. Please choose another time in your account.`, "/portal/meetings"],
};
export function noticeEmail({ template, programme, at }: Notice, site: string) {
  const words = Object.hasOwn(WORDS, template) ? WORDS[template](at ? showTime(at) : "") : null;
  if (!words) return null;
  const { name, home } = SITES[orgFor(programme)], [subject, text, page] = words;
  return { subject, name, text: `Hello,\n\n${text}\n\n${new URL(home + page, site)}\n\n${name}` };
}
