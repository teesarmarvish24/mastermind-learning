import { describe, expect, it } from "vitest";
import { at, section, solve, type Load, type Support } from "@/lib/beam";
import { firstLayer, FLUIDS } from "@/lib/boundary-layer";
import { AREAS, check, QUESTIONS } from "@/lib/business-check";
import { capacity } from "@/lib/capacity";
import { addDays, daysBetween, isDay, weekday } from "@/lib/days";
import { degreeClass, gpa, needed, together } from "@/lib/gpa";
import { calendar } from "@/lib/ics";
import { plan } from "@/lib/planner";

describe("days", () => {
  it("crosses months, years and leap days", () => {
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(daysBetween("2027-01-01", "2027-03-01")).toBe(59);
    expect(weekday("2027-01-01")).toBe(5);
    expect([isDay("2027-02-30"), isDay("2027-2-3"), isDay("2027-02-28")]).toEqual([false, false, true]);
  });
});

describe("study planner", () => {
  const subjects = [{ name: "Maths", exam: "2027-02-10", topics: ["a", "b", "c"] }, { name: "Physics", exam: "2027-01-20", topics: ["x", "y"] }];
  const { days, missed } = plan(subjects, { start: "2027-01-04", perDay: 3, off: [0] });
  it("learns every topic once, before its first review", () => {
    expect(missed).toEqual([]);
    for (const topic of ["a", "b", "c", "x", "y"]) {
      const met = days.flatMap((d) => d.sessions.filter((s) => s.topic === topic).map((s) => s.round));
      expect(met).toEqual(met.map((_, i) => i));
      expect(met.length).toBeGreaterThan(2);
    }
  });
  it("keeps to the daily limit, rest days and exam dates", () => {
    for (const d of days) {
      expect(d.sessions.length).toBeLessThanOrEqual(3);
      expect(weekday(d.day)).not.toBe(0);
      for (const s of d.sessions) expect(d.day < subjects.find((x) => x.name === s.subject)!.exam).toBe(true);
    }
  });
  it("says which topics do not fit, and survives empty or past exams", () => {
    expect(plan([{ name: "M", exam: "2027-01-06", topics: ["1", "2", "3", "4"] }], { start: "2027-01-04", perDay: 1 }).missed.length).toBe(2);
    expect(plan([{ name: "M", exam: "2026-01-06", topics: ["1"] }], { start: "2027-01-04", perDay: 1 })).toEqual({ days: [], missed: [{ subject: "M", topic: "1" }] });
    expect(plan([], { start: "2027-01-04", perDay: 1 })).toEqual({ days: [], missed: [] });
  });
});

describe("grade calculator", () => {
  it("weights grades by units", () => {
    expect(gpa([{ units: 3, grade: "A" }, { units: 2, grade: "C" }]).gpa).toBeCloseTo(4.2);
    expect(gpa([]).gpa).toBe(0);
    expect(together({ units: 20, gpa: 3 }, { units: 20, gpa: 5 }).gpa).toBe(4);
  });
  it("works back from a target", () => {
    const need = needed({ units: 60, gpa: 3.2 }, 40, 3.5);
    expect(together({ units: 60, gpa: 3.2 }, { units: 40, gpa: need }).gpa).toBeCloseTo(3.5);
    expect(needed({ units: 100, gpa: 2 }, 20, 4.5)).toBeGreaterThan(5);
  });
  it("names the class at each edge", () => expect([4.5, 4.49, 3.5, 2.4, 1.5, 1.49].map(degreeClass)).toEqual(["First class", "Second class upper", "Second class upper", "Second class lower", "Third class", "Below third class"]));
});

describe("delivery dates", () => {
  const shop = { people: 2, hoursPerDay: 8, daysPerWeek: 5, hoursPerJob: 4, waiting: 15, newPerWeek: 10, spare: 0.2 };
  it("counts what the team can finish", () => {
    const r = capacity(shop, "2027-01-04");
    expect(r.perWeek).toBe(16);
    expect(r).toMatchObject({ days: 7, promise: "2027-01-11", growth: 0, clearedInWeeks: 2.5, peopleNeeded: 2 });
  });
  it("warns when more comes in than goes out", () => expect(capacity({ ...shop, newPerWeek: 24 }, "2027-01-04")).toMatchObject({ growth: 8, clearedInWeeks: null, peopleNeeded: 3, load: 1.5 }));
});

describe("business check", () => {
  it("needs every answer", () => expect(check([0, 1])).toBeNull());
  it("scores from 0 to 100 and puts the weakest first", () => {
    expect(check(QUESTIONS.map(() => 0))!.total).toBe(0);
    expect(check(QUESTIONS.map(() => 2))!.total).toBe(100);
    expect(check(QUESTIONS.map((q) => (q.area === "Delivery" ? 0 : 2)))!.areas[0]).toMatchObject({ area: "Delivery", score: 0 });
    for (const area of AREAS) expect(QUESTIONS.filter((q) => q.area === area)).toHaveLength(2);
  });
});

describe("beam calculator", () => {
  const L = 3, F = 5000, EI = 4e5;
  const cases = (["simple", "cantilever", "fixed"] as Support[]).flatMap((s) => (["point", "spread"] as Load[]).map((l) => [s, l] as const));
  it.each(cases)("%s, %s: the bend matches the moment (M = -EI y'')", (s, l) => {
    const y = (x: number) => at(s, l, F, L, EI, x).drop, h = 1e-3;
    for (const x of [0.4, 1.1, 2.2, 2.7]) expect(-EI * (y(x + h) - 2 * y(x) + y(x - h)) / h ** 2).toBeCloseTo(at(s, l, F, L, EI, x).moment, 0);
  });
  it("matches the handbook maximums", () => {
    const most = (s: Support, l: Load, x: number) => at(s, l, F, L, EI, x).drop * EI / (F * L ** 3);
    expect(most("simple", "point", L / 2)).toBeCloseTo(1 / 48);
    expect(most("simple", "spread", L / 2)).toBeCloseTo(5 / 384);
    expect(most("cantilever", "point", L)).toBeCloseTo(1 / 3);
    expect(most("cantilever", "spread", L)).toBeCloseTo(1 / 8);
    expect(most("fixed", "point", L / 2)).toBeCloseTo(1 / 192);
    expect(most("fixed", "spread", L / 2)).toBeCloseTo(1 / 384);
  });
  it("knows its sections, and refuses impossible ones", () => {
    expect(section({ shape: "rectangle", width: 0.05, height: 0.1 })!.inertia).toBeCloseTo(4.1667e-6, 9);
    expect(section({ shape: "ibeam", width: 0.055, height: 0.1, web: 0.0041, flange: 0.0057 })!.inertia).toBeCloseTo(1.6e-6, 7); // IPE 100 without its rounded corners
    expect(section({ shape: "tube", diameter: 0.05, wall: 0.03 })).toBeNull();
    expect(section({ shape: "rod", diameter: 0 })).toBeNull();
  });
  it("finds the safety factor", () => {
    const r = solve({ support: "simple", load: "point", force: 1000, length: 2, material: "steel", section: { shape: "rectangle", width: 0.05, height: 0.1 } })!;
    expect(r.stress / 1e6).toBeCloseTo(6);
    expect(r.safety).toBeCloseTo(275 / 6);
  });
});

describe("first mesh layer", () => {
  it("agrees with a hand calculation for air at 50 m/s over 1 m", () => {
    const r = firstLayer({ speed: 50, length: 1, ...FLUIDS.air, yPlus: 1, growth: 1.2 })!;
    expect(r.reynolds).toBeCloseTo(3.4237e6, -3);
    expect(r.friction).toBeCloseTo(0.00303, 4);
    expect(r.centre * 1e6).toBeCloseTo(7.5, 0);
    expect(r.turbulent).toBe(true);
    expect((r.height * (1.2 ** r.layers - 1)) / 0.2).toBeGreaterThanOrEqual(r.thickness);
  });
  it("refuses nonsense", () => expect(firstLayer({ speed: 0, length: 1, ...FLUIDS.air, yPlus: 1, growth: 1.2 })).toBeNull());
});

describe("calendar file", () => {
  it("writes events that other calendars accept", () => {
    const text = calendar([{ id: "1", title: "Maths; part 1, again", notes: "Line\nEND:VEVENT", start: "2027-01-04T17:00:00Z", minutes: 90 }, { id: "2", title: "é".repeat(90), day: "2027-01-05" }], 0);
    expect(text).toContain("DTSTART:20270104T170000Z\r\nDTEND:20270104T183000Z\r\n");
    expect(text).toContain("SUMMARY:Maths\\; part 1\\, again");
    expect(text).toContain("DESCRIPTION:Line\\nEND:VEVENT");
    expect(text).toContain("DTSTART;VALUE=DATE:20270105");
    expect(text.match(/^END:VEVENT/gm)).toHaveLength(2);
    for (const line of text.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
