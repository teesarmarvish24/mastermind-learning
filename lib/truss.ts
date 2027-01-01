/** A steel cantilever truss in two dimensions, solved by the stiffness method. Newtons, metres, pascals. */
export const TRUSS = { bays: 6, bay: 1, height: 1, area: 12e-4, modulus: 210e9, yield: 275e6 } as const;
type Point = { x: number; y: number };

const { bays, bay, height, area, modulus } = TRUSS;
/** Bottom joints are 0–6, top joints 7–13. Joints 0 and 7 are held by the wall. */
export const JOINTS: Point[] = [0, height].flatMap((y) => Array.from({ length: bays + 1 }, (_, i) => ({ x: i * bay, y })));
const top = (i: number) => i + bays + 1;
export const BARS: [number, number][] = Array.from({ length: bays }, (_, i): [number, number][] => [
  [i, i + 1], [top(i), top(i + 1)], [i + 1, top(i + 1)], i % 2 ? [i, top(i + 1)] : [top(i), i + 1],
]).flat();

const HELD = new Set([0, 1, 2 * top(0), 2 * top(0) + 1]);
const free = JOINTS.flatMap((_, j) => [2 * j, 2 * j + 1]).filter((d) => !HELD.has(d));
const shape = ([a, b]: [number, number]) => {
  const dx = JOINTS[b].x - JOINTS[a].x, dy = JOINTS[b].y - JOINTS[a].y, length = Math.hypot(dx, dy);
  return { length, c: dx / length, s: dy / length };
};

/** Gaussian elimination with the largest pivot first. */
function eliminate(A: number[][], b: number[]) {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]];
    for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; if (f) for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; }
  }
  const x = Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - M[i].slice(i + 1, n).reduce((sum, v, j) => sum + v * x[i + 1 + j], 0)) / M[i][i];
  return x;
}

export type Answer = { moves: Point[]; stress: number[] };
/** One newton straight down on top joint `at` (1 to 6). Everything is linear, so any other load is a multiple. */
function unit(at: number): Answer {
  const size = JOINTS.length * 2, K = Array.from({ length: size }, () => Array<number>(size).fill(0));
  for (const bar of BARS) {
    const { length, c, s } = shape(bar), k = (modulus * area) / length, v = [-c, -s, c, s];
    const d = [2 * bar[0], 2 * bar[0] + 1, 2 * bar[1], 2 * bar[1] + 1];
    d.forEach((p, i) => d.forEach((q, j) => { K[p][q] += k * v[i] * v[j]; }));
  }
  const load = free.map((d) => (d === 2 * top(at) + 1 ? -1 : 0)), found = eliminate(free.map((p) => free.map((q) => K[p][q])), load);
  const all = Array<number>(size).fill(0);
  free.forEach((d, i) => { all[d] = found[i]; });
  const moves = JOINTS.map((_, j) => ({ x: all[2 * j], y: all[2 * j + 1] }));
  const stress = BARS.map((bar) => {
    const { length, c, s } = shape(bar), [a, b] = bar;
    return (modulus / length) * ((moves[b].x - moves[a].x) * c + (moves[b].y - moves[a].y) * s);
  });
  return { moves, stress };
}
const UNITS = Array.from({ length: bays }, (_, i) => unit(i + 1));

/** `at` may fall between two joints: the load is then shared between them. Tension is positive. */
export function pull(force: number, at: number): Answer {
  const spot = Math.min(bays, Math.max(1, at)), low = Math.min(bays - 1, Math.floor(spot)), part = spot - low;
  const a = UNITS[low - 1], b = UNITS[low], mix = (p: number, q: number) => force * (p * (1 - part) + q * part);
  return { moves: a.moves.map((m, i) => ({ x: mix(m.x, b.moves[i].x), y: mix(m.y, b.moves[i].y) })), stress: a.stress.map((s, i) => mix(s, b.stress[i])) };
}
