import type { Metadata } from "next";
import ClientFrame from "@/components/ClientFrame";
import Conversation from "@/components/Conversation";
import { loadMessages, requireBusiness } from "@/lib/business";

export const metadata: Metadata = { title: "Questions", robots: { index: false } };

export default async function QuestionsPage() {
  const { supabase, business } = await requireBusiness("/scaleup/portal/questions");
  return (
    <ClientFrame here="/scaleup/portal/questions" name={business.name}>
      <h1 className="title-big">Questions</h1>
      <p className="text-lg text-navy-800 mt-3 mb-8 max-w-[40rem]">Ask us anything about your business. Say what happened and what you have tried, and the reply will be more useful.</p>
      <div className="panel"><Conversation messages={await loadMessages(supabase, business.id)} business={business.id} /></div>
    </ClientFrame>
  );
}
