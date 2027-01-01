import { describe, expect, it } from "vitest";
import { find, PLACES, placesFor } from "@/lib/find";
import { ORGS } from "@/lib/sites";
import { readOrder, replyTo } from "@/lib/order-text";
import { BARS, JOINTS, pull, TRUSS } from "@/lib/truss";

describe("truss", () => {
  const { stress } = pull(30_000, 6), force = (a: number, b: number) => stress[BARS.findIndex(([p, q]) => p === a && q === b)] * TRUSS.area;
  it("matches the method of sections", () => {
    // Cut the first bay. Its diagonal runs from top joint 0 to bottom joint 1, so moments are taken about those two joints
    expect(force(7, 8)).toBeCloseTo(30_000 * 5, 0); // top chord, moment about bottom joint 1
    expect(force(0, 1)).toBeCloseTo(-30_000 * 6, 0); // bottom chord, moment about top joint 0
    expect(force(7, 1)).toBeCloseTo(30_000 * Math.SQRT2, 0); // the diagonal alone carries the shear
  });
  it("keeps the wall still, and moves in step with the load", () => {
    const a = pull(10_000, 4), b = pull(20_000, 4);
    expect(a.moves[0]).toEqual({ x: 0, y: 0 }); expect(JOINTS).toHaveLength(14);
    expect(b.moves[13].y).toBeCloseTo(2 * a.moves[13].y, 12);
    expect(pull(10_000, 6).moves[11].y).toBeCloseTo(a.moves[13].y, 9); // Maxwell: swap the load and the point, same answer
  });
});

describe("order reader", () => {
  const today = new Date(2027, 0, 1), read = (t: string) => readOrder(t, today), date = (d: Date | null) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  it("reads everyday messages", () => {
    const a = read("Good morning, I need 3 blue shirts by Friday, deliver to Yaba");
    expect([a.quantity, a.item, a.place, date(a.due)]).toEqual([3, "blue shirts", "Yaba", [2027, 1, 8]]);
    const b = read("two birthday cakes for 14 March please");
    expect([b.quantity, b.item, date(b.due)]).toEqual([2, "birthday cakes", [2027, 3, 14]]);
    const c = read("pls send 20 packs of jollof rice to Ikeja tomorrow");
    expect([c.quantity, date(c.due)]).toEqual([20, [2027, 1, 2]]);
    expect(date(read("one bag for 31 December").due)).toEqual([2027, 12, 31]);
  });
  it("asks for what is missing", () => {
    expect(read("I want to order some tote bags")).toMatchObject({ quantity: null, item: "tote bags", missing: ["quantity", "due"] });
    expect(read("")).toMatchObject({ missing: ["quantity", "item", "due"] });
    expect(read("5 caps by 31 February").due).toBeNull();
    expect(replyTo(read("hello"))).toContain("How many");
    expect(replyTo(read("3 caps by Friday"))).toContain("Friday 8 January");
  });
});

describe("search", () => {
  it("finds pages by other words, and puts names first", () => {
    expect(find("cgpa", PLACES)[0].href).toBe("/learning/grades");
    expect(find("beam", PLACES)[0].name).toMatch(/beam/i);
    expect(find("whatsapp order", PLACES).map((p) => p.href)).toContain("/scaleup#try");
    expect(find("zzz", PLACES)).toEqual([]);
  });
  it("one organisation never lists another's pages", () => {
    for (const org of ORGS) for (const p of placesFor(org)) expect(p.href.startsWith(`/${org}`), p.href).toBe(true);
  });
});
