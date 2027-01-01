import { expect, it } from "vitest";
import { beamShape, beamStress, flowPast, holeStress } from "@/lib/mechanics";

it("matches the textbook cantilever: PL³/3EI and PL·c/I", () => {
  const P = 800 * 9.81;
  expect(beamShape(800, 1).drop).toBeCloseTo(P / (3 * 210e9 * 1.71e-6), 9);
  expect(beamShape(800, 0)).toEqual({ drop: 0, slope: 0 });
  expect(beamStress(800, 0, 0.05)).toBeCloseTo((P * 0.05) / 1.71e-6, 0);
  expect(beamStress(800, 1, 0.05)).toBe(0);
  expect(beamStress(800, 0, 0.05)).toBeLessThan(235e6); // never past the yield point of S235 steel
});
it("matches Kirsch: 3 times at the top of the hole, 1 at its side, 1 far away", () => {
  expect(holeStress(0, 1)).toBeCloseTo(3, 6);
  expect(holeStress(1, 0)).toBeCloseTo(1, 6);
  expect(holeStress(200, 0)).toBeCloseTo(1, 3);
  expect(holeStress(0, 0)).toBe(0);
});
it("matches ideal flow: stopped at the nose, twice the speed at the top", () => {
  expect(flowPast(-1, 0)[0]).toBeCloseTo(0, 9);
  expect(flowPast(0, 1)[0]).toBeCloseTo(2, 9);
});
