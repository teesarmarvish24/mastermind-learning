import type { Metadata } from "next";
import Price from "@/components/tools/Price";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Price calculator", description: "Find the price that pays for your materials, your time, your running costs and a profit.", alternates: { canonical: "/scaleup/price" } };

export default function Page() {
  return (
    <ToolPage back={["/scaleup", "Mastermind ScaleUp"]} title="Price calculator" text="Find the price that pays for your materials, your time, your running costs and a profit." how={[
      "The cost of one item is its materials, the work in it, and its share of the month’s running costs. The price is that cost divided by what is left after profit, so 25% means a quarter of what the customer pays.",
      "The number of sales that covers the month uses what each sale brings in above its own materials and work. Your market may not accept the price. If so, look at the largest cost first.",
    ]}>
      <Price />
    </ToolPage>
  );
}
