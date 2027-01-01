/** The five-point scale most Nigerian universities use. */
export const GRADES = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 } as const;
export type Grade = keyof typeof GRADES;
export type Result = { units: number; grade: Grade };
export const MAX_GPA = 5;

export function gpa(results: Result[]) {
  const units = results.reduce((t, r) => t + r.units, 0);
  return { units, gpa: units ? results.reduce((t, r) => t + r.units * GRADES[r.grade], 0) / units : 0 };
}
/** Add new results to what was earned before. */
export function together(before: { units: number; gpa: number }, now: { units: number; gpa: number }) {
  const units = before.units + now.units;
  return { units, gpa: units ? (before.units * before.gpa + now.units * now.gpa) / units : 0 };
}
/** The average needed over the units still to come. Above 5 it cannot be done; below 0 it is already safe. */
export const needed = (before: { units: number; gpa: number }, unitsLeft: number, target: number) =>
  unitsLeft > 0 ? (target * (before.units + unitsLeft) - before.units * before.gpa) / unitsLeft : NaN;

export const CLASSES = [["First class", 4.5], ["Second class upper", 3.5], ["Second class lower", 2.4], ["Third class", 1.5]] as const;
export const degreeClass = (value: number) => CLASSES.find(([, from]) => Math.round(value * 100) / 100 >= from)?.[0] ?? "Below third class";
