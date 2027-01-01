import { expect, it } from "vitest";
import { enquiryText } from "@/lib/practices";

it("keeps the practice and extra answers, and ignores anything it does not know", () => {
  expect(enquiryText({ practice: "ScaleUp", business: " Ada Stores ", phone: "", hack: "x", message: " Help " })).toBe("[ScaleUp]\nBusiness: Ada Stores\nHelp");
  expect(enquiryText({ practice: "<b>", year: 5, message: "Hi" })).toBe("Hi");
  expect(enquiryText({ phone: "9".repeat(500), message: "Hi" }).length).toBeLessThan(140);
});
