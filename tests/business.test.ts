import { describe, expect, it } from "vitest";
import { diagnose, QUESTIONS } from "@/lib/diagnosis";
import { FEATURES, includes } from "@/lib/plans";

const answers = (picks: number[]) => picks.map((pick) => ({ pick, text: "" }));
describe("diagnosis", () => {
  it("has ten questions, the last one about the limit", () => { expect(QUESTIONS).toHaveLength(10); expect(QUESTIONS[9].picks).toHaveLength(4); expect(QUESTIONS.flatMap((q, i) => (q.key ? [i + 1] : []))).toEqual([4, 7, 9]); });
  it("puts the weakest first, and the telling questions before equals", () => expect(diagnose(answers([0, 2, 2, 1, 2, 2, 0, 2, 0, 3]))).toMatchObject({ score: 61, limit: { name: "Cash" }, first: [{ number: 7 }, { number: 9 }, { number: 1 }] }));
  it("a strong business has nothing to fix first", () => expect(diagnose(answers([2, 2, 2, 2, 2, 2, 2, 2, 2, 0]))).toMatchObject({ score: 100, first: [] }));
  it.each([[[1, 1]], [[2, 2, 2, 2, 2, 2, 2, 2, 3, 0]], [[2, 2, 2, 2, 2, 2, 2, 2, 2, 4]], [[-1, 2, 2, 2, 2, 2, 2, 2, 2, 0]], [[0.5, 2, 2, 2, 2, 2, 2, 2, 2, 0]]])("refuses %j", (picks) => expect(diagnose(answers(picks))).toBeNull());
});

it("higher plans include the lower ones", () => {
  expect([includes("free", "basic"), includes("basic", "basic"), includes("premium", "free")]).toEqual([false, true, true]);
  for (const list of Object.values(FEATURES)) expect(new Set(list.map(([, p]) => p)).size).toBe(3);
});
