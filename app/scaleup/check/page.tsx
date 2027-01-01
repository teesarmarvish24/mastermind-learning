import type { Metadata } from "next";
import Check from "@/components/tools/Check";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Business check", description: "Eight questions about orders, money, delivery and customers that show what to fix first in a small business.", alternates: { canonical: "/scaleup/check" } };

export default function Page() {
  return (
    <ToolPage back={["/scaleup","Mastermind ScaleUp"]} title="Business check" text="Eight questions, about two minutes. You see which part of your business to fix first, and how to start." how={[
      "Each answer earns 0, 1 or 2 points. Each area is scored out of 100 from its two questions, and the total is the average of the four areas.",
      "The score compares your business with good practice, not with other businesses. Your answers stay on this page unless you choose to send them to us.",
    ]}>
      <Check />
    </ToolPage>
  );
}
