/** A 1 m steel cantilever (IPE 100 section) with a weight hung from its free end. Euler-Bernoulli beam theory. */
export const BEAM = { length: 1, height: 0.1, width: 0.055, flange: 0.0057, web: 0.0041, inertia: 1.71e-6, modulus: 210e9 };
export const MAX_KG = 800;
const G = 9.81;

/** How far the beam has dropped (m) and its slope, x metres from the wall. */
export function beamShape(kg: number, x: number) {
  const force = kg * G, { length: L, modulus: E, inertia: I } = BEAM;
  return { drop: (force * x * x * (3 * L - x)) / (6 * E * I), slope: (force * x * (2 * L - x)) / (2 * E * I) };
}
/** Bending stress (Pa), x metres from the wall and y metres above the middle of the section. */
export const beamStress = (kg: number, x: number, y: number) => (kg * G * (BEAM.length - x) * y) / BEAM.inertia;

/** Von Mises stress near a round hole of radius 1 in a wide plate pulled sideways, as a multiple of the pull (Kirsch, 1898). */
export function holeStress(x: number, y: number) {
  const r2 = x * x + y * y;
  if (r2 < 1) return 0;
  const a = 1 / r2, a2 = a * a, t = Math.atan2(y, x), c = Math.cos(2 * t), s = Math.sin(2 * t);
  const rr = (1 - a) / 2 + ((1 - 4 * a + 3 * a2) * c) / 2;
  const tt = (1 + a) / 2 - ((1 + 3 * a2) * c) / 2;
  const rt = (-(1 + 2 * a - 3 * a2) * s) / 2;
  return Math.sqrt(rr * rr - rr * tt + tt * tt + 3 * rt * rt);
}

const RAMP = [[30, 63, 102], [84, 130, 178], [214, 227, 240], [233, 178, 122], [201, 112, 48], [166, 58, 22]];
/** Low stress is navy, high stress is bronze to red. `level` runs from 0 to 1. */
export function stressColour(level: number): [number, number, number] {
  const at = Math.min(0.9999, Math.max(0, level)) * (RAMP.length - 1), i = Math.floor(at), f = at - i;
  return [0, 1, 2].map((k) => Math.round(RAMP[i][k] + (RAMP[i + 1][k] - RAMP[i][k]) * f)) as [number, number, number];
}

/** Ideal flow past a cylinder of radius 1, as [along, across] multiples of the incoming speed. */
export function flowPast(x: number, y: number): [number, number] {
  const r4 = (x * x + y * y) ** 2;
  return [1 - (x * x - y * y) / r4, (-2 * x * y) / r4];
}
