export const AREAS = ["Orders", "Money", "Delivery", "Customers"] as const;
export type Area = (typeof AREAS)[number];
/** Answers run from the weakest (0 points) to the strongest (2 points). */
export const QUESTIONS: { area: Area; ask: string; answers: [string, string, string] }[] = [
  { area: "Orders", ask: "Where do your orders end up?", answers: ["In chats and in my head", "I copy them into a notebook or sheet", "In one list, without copying"] },
  { area: "Orders", ask: "A customer messages at 11 pm. What happens?", answers: ["They wait until I see it", "They get an automatic greeting", "They can place the order there and then"] },
  { area: "Money", ask: "How do you know a transfer has come in?", answers: ["The customer sends a screenshot", "I check my bank app for each one", "It is matched to the order for me"] },
  { area: "Money", ask: "Could you say today who still owes you?", answers: ["No", "After some searching", "Yes, straight away"] },
  { area: "Delivery", ask: "How do you choose a delivery date?", answers: ["I say what the customer wants to hear", "I guess from how busy I feel", "I check the work already booked"] },
  { area: "Delivery", ask: "How often is an order late?", answers: ["Most weeks", "Now and then", "Rarely"] },
  { area: "Customers", ask: "How do customers learn that an order is ready?", answers: ["They ask me", "I message each one when I remember", "They are told at every stage"] },
  { area: "Customers", ask: "When did you last write to past customers?", answers: ["I never have", "Some months ago", "Within the last month"] },
];
const FIXES: Record<Area, { title: string; text: string }> = {
  Orders: { title: "Put every order in one list", text: "Until you have a system, use one sheet with a row for each order: name, item, price, date promised. Nothing counts as an order until it is in the sheet." },
  Money: { title: "Match each payment to an order", text: "Give every order a short number and ask customers to write it on the transfer. Check the bank once a day against the list, and never against a screenshot." },
  Delivery: { title: "Promise dates from your real workload", text: "Work out how many jobs you can finish in a week, then count what is already waiting before you give a date. Our delivery date calculator does this for you." },
  Customers: { title: "Tell customers before they ask", text: "Write three short messages: order received, in progress, ready. Send the right one each time an order moves, and write to past customers once a month." },
};

/** Scores each area out of 100 and puts the weakest first. */
export function check(answers: (number | undefined)[]) {
  if (QUESTIONS.some((_, i) => ![0, 1, 2].includes(answers[i] as number))) return null;
  const areas = AREAS.map((area) => {
    const points = QUESTIONS.flatMap((q, i) => (q.area === area ? [answers[i]!] : []));
    return { area, score: Math.round((points.reduce((a, b) => a + b, 0) / (points.length * 2)) * 100), ...FIXES[area] };
  });
  return { total: Math.round(areas.reduce((t, a) => t + a.score, 0) / areas.length), areas: areas.slice().sort((a, b) => a.score - b.score) };
}
