import { sendMessage } from "@/app/scaleup/portal/actions";
import ActionForm from "@/components/ActionForm";
import type { Message } from "@/lib/business";
import { showTime } from "@/lib/days";

/** What a business and ScaleUp have written to each other. `asScaleUp` turns the sides round for the owner. */
export default function Conversation({ messages, business, asScaleUp = false }: { messages: Message[]; business: string; asScaleUp?: boolean }) {
  return (
    <>
      {messages.length > 0 && <ol className="space-y-4 mb-8">{messages.map((m) => { const mine = m.from_scaleup === asScaleUp; return <li key={m.id} className={`max-w-[38rem] p-4 sm:p-5 ${mine ? "ml-6 sm:ml-auto bg-navy-800 text-white" : "mr-6 sm:mr-auto bg-navy-100"}`}><p className={`text-sm ${mine ? "text-navy-100" : "text-navy-700"}`}>{mine ? "You" : asScaleUp ? "The business" : "ScaleUp"}, {showTime(m.created_at)}</p><p className="mt-1 whitespace-pre-line break-words">{m.body}</p></li>; })}</ol>}
      <ActionForm action={sendMessage} label="Send" done="Sent." clear className="space-y-4"><input type="hidden" name="business_id" value={business} /><label className="label">{asScaleUp ? "Your reply" : "Your question"}<textarea name="body" rows={4} required maxLength={4000} className="field" /></label></ActionForm>
    </>
  );
}
