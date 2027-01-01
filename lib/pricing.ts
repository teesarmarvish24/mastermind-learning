/** What to charge for one item so that it pays for itself, the running costs and a profit. Money is in naira. */
export type Costs = { materials: number; hours: number; hourly: number; monthly: number; perMonth: number; margin: number };
/** `margin` is the share of the price that is profit, from 0 to 0.95. */
export function price({ materials, hours, hourly, monthly, perMonth, margin }: Costs) {
  if (![materials, hours, hourly, monthly].every((v) => v >= 0) || !(perMonth > 0) || !(margin >= 0 && margin <= 0.95)) return null;
  const direct = materials + hours * hourly, share = monthly / perMonth, cost = direct + share, charge = cost / (1 - margin);
  return {
    direct, share, cost, price: charge, profit: charge - cost,
    /** Sales a month at this price before the running costs are covered. Null when a sale brings in nothing above its own cost. */
    breakEven: charge > direct ? Math.ceil(monthly / (charge - direct) - 1e-9) : null,
  };
}
export const naira = (v: number) => `₦${v.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
