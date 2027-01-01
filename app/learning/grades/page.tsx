import type { Metadata } from "next";
import Grades from "@/components/tools/Grades";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Grade calculator", description: "Work out your GPA and CGPA on the five-point scale, and the average you need to reach your target class.", alternates: { canonical: "/learning/grades" } };

export default function Page() {
  return (
    <ToolPage back={["/learning","Mastermind Learning"]} title="Grade calculator" text="Work out your GPA and CGPA, and the average you need to reach your target." how={[
      "Each grade is worth points: A is 5, B is 4, C is 3, D is 2, E is 1 and F is 0. Points are multiplied by units, added up, and divided by the total units.",
      "Classes: first class from 4.50, second class upper from 3.50, second class lower from 2.40, third class from 1.50. Some schools use other limits, so check your student handbook.",
      "Your grades are kept on this device only. Nothing is sent to us.",
    ]}>
      <Grades />
    </ToolPage>
  );
}
