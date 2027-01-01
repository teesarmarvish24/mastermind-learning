import { describe, expect, it } from "vitest";
import { dueNow, readCards, review, type Card } from "@/lib/flashcards";
import { GROWTH, nextStage, STAGES } from "@/lib/growth";
import { noticeEmail } from "@/lib/leads/notices";
import { meshCheck } from "@/lib/mesh-check";
import { price } from "@/lib/pricing";
import { orgFor, SITES, siteForPath } from "@/lib/sites";

describe("organisations", () => {
  it.each([["/", "solutions"], ["/about", "solutions"], ["/learning-other", "solutions"], ["/learning", "learning"], ["/learning/portal/x", "learning"], ["/scaleup#try", "scaleup"], ["/simulation-mastery/beam", "simulation-mastery"]])("%s belongs to %s", (path, site) => expect(siteForPath(path)).toBe(site));
  it("no organisation links to another in its menu or footer", () => {
    for (const site of ["learning", "scaleup", "simulation-mastery"] as const) for (const [, href] of [...SITES[site].menu, ...SITES[site].portal, ...SITES[site].foot]) expect(siteForPath(href), href).toBe(site);
  });
  it("knows who teaches what", () => expect([orgFor("simulation"), orgFor("learning"), orgFor("scaleup")]).toEqual(["simulation-mastery", "learning", "scaleup"]));
});

it("the five stages follow each other, each with a short checklist", () => {
  expect([nextStage("diagnose"), nextStage("scale")]).toEqual(["organise", undefined]);
  for (const s of STAGES) { const n = GROWTH[s].checklist.length; expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(5); }
});

describe("price calculator", () => {
  it("covers every cost and leaves the profit asked for", () => {
    // 4,000 materials + 2 h at 1,000 + 60,000 a month over 30 items = 8,000; a fifth of the price is profit
    const r = price({ materials: 4000, hours: 2, hourly: 1000, monthly: 60_000, perMonth: 30, margin: 0.2 })!;
    expect(r).toMatchObject({ direct: 6000, share: 2000, cost: 8000, price: 10_000, profit: 2000, breakEven: 15 });
  });
  it("says so when a sale adds nothing, and refuses nonsense", () => {
    expect(price({ materials: 100, hours: 0, hourly: 0, monthly: 0, perMonth: 1, margin: 0 })!.breakEven).toBeNull();
    expect(price({ materials: 1, hours: 1, hourly: 1, monthly: 1, perMonth: 0, margin: 0.2 })).toBeNull();
    expect(price({ materials: 1, hours: 1, hourly: 1, monthly: 1, perMonth: 1, margin: 1 })).toBeNull();
  });
});

describe("flashcards", () => {
  const card: Card = { id: "a", front: "q", back: "a", box: 0, due: "2027-01-01" };
  it("waits longer after each right answer, and starts again after a wrong one", () => {
    const once = review(card, true, "2027-01-01"), twice = review(once, true, once.due);
    expect([once.due, twice.due, review(twice, false, "2027-02-01")]).toMatchObject(["2027-01-02", "2027-01-05", { box: 0, due: "2027-02-01" }]);
    expect(review({ ...card, box: 5 }, true, "2027-01-01")).toMatchObject({ box: 5, due: "2027-02-05" });
  });
  it("shows only what is due, oldest first", () => expect(dueNow([{ ...card, id: "b", due: "2027-01-03" }, { ...card, id: "c", due: "2026-12-30" }, card], "2027-01-01").map((c) => c.id)).toEqual(["c", "a"]));
  it("reads pasted lines and gives back the ones it can’t use", () => expect(readCards("Ohm’s law = V=IR\n\nentropy=disorder\nno answer here\n= x")).toEqual({ cards: [{ front: "Ohm’s law", back: "V=IR" }, { front: "entropy", back: "disorder" }], skipped: ["no answer here", "= x"] }));
});

describe("mesh check", () => {
  it("matches the worked example published with the method", () => {
    // Celik and others 2008, Table 1, first column: order 1.53, limit 6.1685, GCI 2.2%
    const r = meshCheck([18000, 8000, 4500], [6.063, 5.972, 5.863], 2)!;
    expect(r.order).toBeCloseTo(1.53, 2); expect(r.limit).toBeCloseTo(6.1685, 3); expect(r.change * 100).toBeCloseTo(1.5, 1); expect(r.gci * 100).toBeCloseTo(2.2, 1);
  });
  it("finds the exact answer of a second-order method", () => {
    const at = (h: number) => 10 + 3 * h * h, r = meshCheck([64, 16, 4], [at(1), at(2), at(4)], 2)!;
    expect(r.order).toBeCloseTo(2, 5); expect(r.limit).toBeCloseTo(10, 5); expect(r.swings).toBe(false);
  });
  it("refuses meshes in the wrong order or results that do not change", () => { expect(meshCheck([1, 2, 3], [1, 2, 3], 3)).toBeNull(); expect(meshCheck([300, 200, 100], [1, 1, 2], 3)).toBeNull(); });
});

describe("notices", () => {
  it("name the organisation, link to the right page, and show Lagos time", () => {
    expect(noticeEmail({ template: "meeting_yours", programme: "scaleup", at: "2027-01-04T17:00:00Z" }, "https://site.test")).toMatchObject({ name: "Mastermind ScaleUp", subject: expect.stringContaining("18:00"), text: expect.stringContaining("https://site.test/scaleup/portal/meetings") });
    expect(noticeEmail({ template: "question_answered", programme: "simulation" }, "https://site.test")!.text).toContain("/simulation-mastery/portal");
    expect(noticeEmail({ template: "toString", programme: "learning" }, "https://site.test")).toBeNull();
  });
});
