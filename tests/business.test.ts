import { describe, expect, it } from "vitest";
import { diagnose, QUESTIONS } from "@/lib/diagnosis";
import { numbers, toCsv, type Order } from "@/lib/order-numbers";
import { FEATURES, includes } from "@/lib/plans";

const answers = (picks: number[]) => picks.map((pick) => ({ pick, text: "" }));
describe("diagnosis", () => {
  it("has ten questions, the last one about the limit", () => { expect(QUESTIONS).toHaveLength(10); expect(QUESTIONS[9].picks).toHaveLength(4); expect(QUESTIONS.flatMap((q, i) => (q.key ? [i + 1] : []))).toEqual([4, 7, 9]); });
  it("puts the weakest first, and the telling questions before equals", () => expect(diagnose(answers([0, 2, 2, 1, 2, 2, 0, 2, 0, 3]))).toMatchObject({ score: 61, limit: { name: "Cash" }, first: [{ number: 7 }, { number: 9 }, { number: 1 }] }));
  it("a strong business has nothing to fix first", () => expect(diagnose(answers([2, 2, 2, 2, 2, 2, 2, 2, 2, 0]))).toMatchObject({ score: 100, first: [] }));
  it.each([[[1, 1]], [[2, 2, 2, 2, 2, 2, 2, 2, 3, 0]], [[2, 2, 2, 2, 2, 2, 2, 2, 2, 4]], [[-1, 2, 2, 2, 2, 2, 2, 2, 2, 0]], [[0.5, 2, 2, 2, 2, 2, 2, 2, 2, 0]]])("refuses %j", (picks) => expect(diagnose(answers(picks))).toBeNull());
});

const order = (o: Partial<Order>): Order => ({ id: "1", customer: "Ada", phone: "", item: "Bag", quantity: 1, price: 1000, due: null, place: "", stage: "new", paid: false, delivered_on: null, created_on: "2027-01-02", ...o });
describe("order numbers", () => {
  it("counts money, lateness and returning customers", () => {
    const n = numbers([
      order({ paid: true, stage: "delivered", due: "2027-01-05", delivered_on: "2027-01-05" }),
      order({ customer: "ada ", item: "bag ", quantity: 3, due: "2027-01-08" }),
      order({ customer: "Bola", phone: "0803 123 4567", stage: "delivered", due: "2027-01-05", delivered_on: "2027-01-06", paid: true }),
      order({ customer: "B.", phone: "+2348031234567", due: "2027-01-10", created_on: "2026-12-30" }),
      order({ stage: "cancelled", price: 9999, due: "2027-01-01" }),
    ], "2027-01-10");
    expect(n).toMatchObject({ paid: 2000, owed: 2000, owing: 2, open: 2, late: 1, onTime: 50, customers: 2, returning: 2, top: [["bag", 6]], months: [{ month: "2027-01", orders: 3, sales: 3000 }, { month: "2026-12", orders: 1 }] });
  });
  it("says nothing about an empty list", () => expect(numbers([], "2027-01-10")).toMatchObject({ paid: 0, onTime: null, months: [], top: [] }));
  it("keeps formulas and quotes harmless in the spreadsheet", () => expect(toCsv([order({ customer: "=HYPERLINK(1)", item: 'the "big", one' })]).split("\r\n")[1]).toContain(`"'=HYPERLINK(1)","","the ""big"", one"`));
});
it("higher plans include the lower ones", () => {
  expect([includes("free", "basic"), includes("basic", "basic"), includes("premium", "free")]).toEqual([false, true, true]);
  for (const list of Object.values(FEATURES)) expect(new Set(list.map(([, p]) => p)).size).toBe(3);
});
