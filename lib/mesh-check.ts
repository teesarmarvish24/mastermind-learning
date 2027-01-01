/**
 * Is the mesh fine enough? The grid convergence index, from the same result on three meshes.
 * Method: Celik and others, "Procedure for estimation and reporting of uncertainty due to discretization in CFD applications",
 * Journal of Fluids Engineering 130 (2008). `cells` and `values` run from the finest mesh to the coarsest.
 */
export function meshCheck(cells: number[], values: number[], dimensions: 2 | 3) {
  if (cells.length !== 3 || values.length !== 3 || !cells.every((c) => c > 0) || !values.every(Number.isFinite) || !(cells[0] > cells[1] && cells[1] > cells[2])) return null;
  const r21 = (cells[0] / cells[1]) ** (1 / dimensions), r32 = (cells[1] / cells[2]) ** (1 / dimensions);
  const e21 = values[1] - values[0], e32 = values[2] - values[1];
  if (e21 === 0 || e32 === 0 || values[0] === 0) return null;
  const ratio = e32 / e21, s = Math.sign(ratio);
  let p = 2;
  for (let i = 0; i < 200; i++) {
    const q = Math.log((r21 ** p - s) / (r32 ** p - s)), next = Math.abs(Math.log(Math.abs(ratio)) + q) / Math.log(r21);
    if (!Number.isFinite(next)) return null;
    if (Math.abs(next - p) < 1e-9) { p = next; break; }
    p = (p + next) / 2;
  }
  // An order close to zero means the meshes say nothing about where the answer is going
  if (!(p > 0.05)) return null;
  const limit = (r21 ** p * values[0] - values[1]) / (r21 ** p - 1);
  const change = Math.abs(e21 / values[0]);
  return { order: p, r21, r32, limit, change, gci: (1.25 * change) / (r21 ** p - 1), swings: s < 0, closeRatios: r21 < 1.3 || r32 < 1.3 };
}
