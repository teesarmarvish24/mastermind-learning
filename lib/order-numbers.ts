export const STAGES = ["new", "working", "ready", "delivered", "cancelled"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_NAMES: Record<Stage, string> = { new: "New", working: "In progress", ready: "Ready", delivered: "Delivered", cancelled: "Cancelled" };
/** Days are "2027-01-31" text. Price is for the whole order. */
export type Order = { id: string; customer: string; phone: string; item: string; quantity: number; price: number; due: string | null; place: string; stage: Stage; paid: boolean; delivered_on: string | null; created_on: string };

export const isLate = (o: Order, today: string) => !!o.due && o.due < today && !["delivered", "cancelled"].includes(o.stage);
export const naira = (n: number) => `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

export function numbers(orders: Order[], today: string) {
  const real = orders.filter((o) => o.stage !== "cancelled"), sum = (list: Order[]) => list.reduce((t, o) => t + o.price, 0);
  // The same customer may be written in different ways, so a phone number counts first
  const visits = new Map<string, number>(), items = new Map<string, number>(), months = new Map<string, { orders: number; sales: number }>();
  for (const o of real) {
    const who = o.phone.replace(/\D/g, "").slice(-10) || o.customer.trim().toLowerCase(), item = o.item.trim().toLowerCase(), month = o.created_on.slice(0, 7), m = months.get(month) ?? { orders: 0, sales: 0 };
    visits.set(who, (visits.get(who) ?? 0) + 1);
    items.set(item, (items.get(item) ?? 0) + o.quantity);
    months.set(month, { orders: m.orders + 1, sales: m.sales + o.price });
  }
  const dated = real.filter((o) => o.stage === "delivered" && o.due && o.delivered_on);
  return {
    paid: sum(real.filter((o) => o.paid)), owed: sum(real.filter((o) => !o.paid)), owing: real.filter((o) => !o.paid).length,
    open: real.filter((o) => o.stage !== "delivered").length, late: real.filter((o) => isLate(o, today)).length,
    onTime: dated.length ? Math.round((dated.filter((o) => o.delivered_on! <= o.due!).length / dated.length) * 100) : null,
    customers: visits.size, returning: [...visits.values()].filter((n) => n > 1).length,
    top: [...items].sort((a, b) => b[1] - a[1]).slice(0, 5),
    months: [...months].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12).map(([month, m]) => ({ month, ...m })),
  };
}

/** One row per order. A cell that a spreadsheet would run as a formula is made plain text. */
export function toCsv(orders: Order[]) {
  const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
  return [["Date", "Customer", "Phone", "Item", "Quantity", "Price", "Due", "Deliver to", "Stage", "Paid", "Delivered on"], ...orders.map((o) => [o.created_on, o.customer, o.phone, o.item, o.quantity, o.price, o.due, o.place, STAGE_NAMES[o.stage], o.paid ? "Yes" : "No", o.delivered_on])].map((r) => r.map(cell).join(",")).join("\r\n");
}
