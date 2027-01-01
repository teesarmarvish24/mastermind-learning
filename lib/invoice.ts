/** An invoice: what was sold, what is taken off and what is left to pay. Money is in naira. */
export type Line = { what: string; count: string; each: string };
const number = (v: string) => { const n = Number(v); return v.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : 0; };
/** Works in kobo, so that 0.1 + 0.2 never becomes 0.30000000000000004. */
const kobo = (v: number) => Math.round(v * 100);
export const lineTotal = (l: Line) => kobo(number(l.count) * number(l.each)) / 100;
export function invoiceTotal(lines: Line[], discount: string, paid: string) {
  const sub = lines.reduce((t, l) => t + kobo(lineTotal(l)), 0), off = Math.min(sub, kobo(number(discount))), total = sub - off, got = Math.min(total, kobo(number(paid)));
  return { subtotal: sub / 100, discount: off / 100, total: total / 100, paid: got / 100, due: (total - got) / 100 };
}
