import type { Metadata } from "next";
import Flashcards from "@/components/tools/Flashcards";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Flashcards", description: "Turn your notes into cards. You only go through the ones that are due today.", alternates: { canonical: "/learning/flashcards" } };

export default function Page() {
  return (
    <ToolPage back={["/learning", "Mastermind Learning"]} title="Flashcards" text="Turn your notes into cards. You only go through the ones that are due today." how={[
      "A card you know comes back after 1, 3, 7, 16 and then 35 days. One you didn’t know starts again the same day. Trying to remember just before you forget is what makes it last.",
      "Your cards are kept in this browser on this device. If you clear the browser, they go too.",
    ]}>
      <Flashcards />
    </ToolPage>
  );
}
