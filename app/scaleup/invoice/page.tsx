import type { Metadata } from "next";
import Invoice from "@/components/tools/Invoice";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Invoice maker", description: "Fill in the details, then save a clean invoice as a PDF or print it.", alternates: { canonical: "/scaleup/invoice" } };

export default function Page() {
  return (
    <ToolPage back={["/scaleup", "Mastermind ScaleUp"]} title="Invoice maker" text="Fill in the details, then save a clean invoice as a PDF or print it." how={[
      "Press the button and choose “Save as PDF” in the print window. On a phone, choose the PDF printer.",
      "The invoice is kept in this browser only. We never see it. Check with your accountant if you charge VAT.",
    ]}>
      <Invoice />
    </ToolPage>
  );
}
