import type { Metadata } from "next";
import Planner from "@/components/tools/Planner";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Study planner", description: "Turn your exam dates and topics into a revision timetable, with reviews spaced out so you remember. Free, no account.", alternates: { canonical: "/learning/planner" } };

export default function Page() {
  return (
    <ToolPage back={["/learning","Mastermind Learning"]} title="Study planner" text="Enter your exams and topics. You get a day-by-day timetable that you can add to your phone’s calendar." how={[
      "Each topic appears once to learn, then again after 1, 3, 7 and 16 days to test yourself. If a day is full, a review moves to the next free day.",
      "Testing yourself after a gap helps you remember more than reading the same notes again. When a day says “test yourself”, try to write down what you know before you open your notes.",
      "Your subjects are kept on this device only. Nothing is sent to us.",
    ]}>
      <Planner />
    </ToolPage>
  );
}
