import type { Metadata } from "next";
import Delivery from "@/components/tools/Delivery";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Delivery date calculator", description: "See how many orders your team can finish in a week, and the delivery date you can honestly promise.", alternates: { canonical: "/scaleup/delivery-dates" } };

export default function Page() {
  return (
    <ToolPage back={["/scaleup","Mastermind ScaleUp"]} title="Delivery date calculator" text="See how many orders your team can finish in a week, and the date you can honestly promise a new customer." how={[
      "Your working hours each week, less the time lost to problems, are divided by the hours one order takes. That gives the orders you can finish in a week.",
      "A new order waits behind everything already in the queue. The date assumes you work on orders in turn and that they take about the same time. Add a few days if yours vary a lot.",
    ]}>
      <Delivery />
    </ToolPage>
  );
}
