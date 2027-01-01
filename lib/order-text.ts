/** Reads an order written the way a customer writes it. No outside service: plain rules, so the result is always the same. */
export type Order = { quantity: number | null; item: string | null; due: Date | null; place: string | null; missing: ("quantity" | "item" | "due")[] };
const NUMBERS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, twenty: 20, dozen: 12 };
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAY_WORDS = "today|tomorrow|(?:next |this )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|next week|\\d{1,2}(?:st|nd|rd|th)?(?: of)? (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const add = (from: Date, days: number) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);

function day(words: string, today: Date): Date | null {
  if (words === "today") return add(today, 0);
  if (words === "tomorrow") return add(today, 1);
  if (words === "next week") return add(today, 7);
  const name = DAYS.findIndex((d) => words.endsWith(d));
  // "Friday" said on a Friday means the one a week away
  if (name >= 0) return add(today, ((name - today.getDay() + 7) % 7 || 7));
  const date = words.match(/^(\d{1,2})\D* ([a-z]{3})[a-z]*$/);
  if (!date) return null;
  const month = MONTHS.indexOf(date[2]), make = (year: number) => new Date(year, month, Number(date[1]));
  let found = make(today.getFullYear());
  if (found.getMonth() !== month) return null; // 31 February
  if (found < add(today, 0)) found = make(today.getFullYear() + 1);
  return found;
}

export function readOrder(message: string, today: Date): Order {
  const text = message.slice(0, 300).replace(/\s+/g, " ").trim();
  const due = text.match(new RegExp(`\\b(${DAY_WORDS})\\b`, "i")), dueDate = due ? day(due[1].toLowerCase(), today) : null;
  const place = text.match(/\b(?:deliver(?:ed|y)?|bring|send|sent|ship(?:ped)?)(?: (?:it|them))?(?: (?:to|in|at))? ([A-Za-z][\w' -]*?)(?= (?:by|before|on|for|this|next|today|tomorrow|please|and)\b|[.,!?;]|$)/i);
  // Dates and places are taken out first, so their numbers are not read as an amount
  let rest = text;
  for (const part of [due?.[0], place?.[0]]) if (part) rest = rest.replace(part, " | ");
  const amount = rest.match(new RegExp(`\\b(?:(\\d{1,5})(?:x| x)?|(${Object.keys(NUMBERS).join("|")}))\\b(?: (?:pieces|pcs|packs?) of| of)? +([^|.,!?;\\d]+)`, "i"));
  const item = (amount?.[3] ?? rest.match(/\b(?:need|want|order|get|buy|have)(?: to (?:order|buy|get))?(?: me)?(?: some)? ([^|.,!?;\d]+)/i)?.[1] ?? "").split(/\b(?:by|before|on|for|to|please|pls|and|delivered|with delivery|that|which)\b/i)[0].trim() || null;
  const quantity = !amount ? null : amount[1] ? Number(amount[1]) : NUMBERS[amount[2].toLowerCase()];
  const order = { quantity: quantity && item ? quantity : null, item, due: dueDate, place: place?.[1].trim() || null };
  return { ...order, missing: (["quantity", "item", "due"] as const).filter((k) => order[k] === null) };
}

const ASK = { quantity: "How many would you like?", item: "What would you like to order?", due: "Which day do you need it?" };
/** What the customer would be sent back. */
export function replyTo(order: Order) {
  if (order.missing.length) return `Thanks for your message. ${order.missing.map((m) => ASK[m]).join(" ")}`;
  const when = order.due!.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return `Thank you. We have ${order.quantity} ${order.item} for ${when}${order.place ? `, delivered to ${order.place}` : ""}. We’ll confirm as soon as your payment arrives.`;
}
