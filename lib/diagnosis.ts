/** The ten-question business diagnosis. Plain rules, so the same answers always give the same report. */
export type Answer = { pick: number; text: string };
export type Question = {
  area: string; ask: string; hint: string;
  /** From weakest (0 points) to strongest (2). The last question has four choices and no points. */
  picks: string[];
  /** For the person running the interview. */
  listen: string;
  /** These questions most often point to the real problem. */
  key?: boolean;
  fix: string;
};
export const QUESTIONS: Question[] = [
  { area: "Value and customer", ask: "What specific problem do people pay you to solve, and who actually signs the check?", hint: "Think of the last person who paid you. What did they need, and who approved the payment?", picks: ["Hard to say in one sentence", "Clear, but it changes from customer to customer", "One clear problem, and I know who approves payment"], listen: "Listen for one named customer. If the user and the payer are different people, note both.", fix: "Write one sentence: who pays you, for what problem. Check it against your last ten sales and stop selling what doesn’t fit." },
  { area: "How cash comes in", ask: "How does cash actually enter the business—one-off sales, retainers, subscriptions, or milestones—and how long after delivery do you get paid?", hint: "Use your last three orders. How many days passed between delivery and payment?", picks: ["Mostly paid after delivery, often late", "A mix of before and after", "Paid, or a deposit taken, before work starts"], listen: "Ask for the dates on the last three payments, not the payment policy.", fix: "Ask for a deposit before work starts, and the balance before delivery. Try it on new customers first." },
  { area: "From order to cash", ask: "Walk me through your most recent completed order, step by step, from the first touchpoint to cash in the bank.", hint: "Name each step and who did it. Include the waiting.", picks: ["Every order goes differently", "Mostly the same, but not written down", "The same steps each time, written down"], listen: "If you hear “usually we…”, say: “Show me how that happened on Tuesday.” Write down each wait.", fix: "Write the steps of your last order on one page, with a name beside each. Use that page for the next five orders and correct it." },
  { area: "Waiting and hand-offs", key: true, ask: "Where does work consistently sit waiting for someone’s approval, input, or handoff?", hint: "Which job is waiting right now, and for whom?", picks: ["Something waits for one person most days", "Now and then", "Work rarely waits"], listen: "A long pause here often points to the real problem. Wait, and let them answer.", fix: "Choose the decision that holds up most work. Write the rule you use to make it, and let someone else decide when the rule is met." },
  { area: "Why customers complain", ask: "What are the top two reasons customers ask for refunds, churn, or complain after buying?", hint: "Look at the last five complaints or customers who did not come back.", picks: ["I don’t know the reasons", "I know them, and they still happen", "I know them, and we have fixed at least one"], listen: "Ask to see the last complaint message itself.", fix: "For two weeks, write down every complaint in the customer’s own words. Fix the one that appears most." },
  { area: "Work done by hand", ask: "What repetitive manual task eats the most hours every week that everyone wishes they could automate?", hint: "Count the hours it took last week.", picks: ["It takes more than five hours a week", "One to five hours a week", "Less than an hour a week"], listen: "Ask who did it last week and how long it took.", fix: "Write down each step of that task and time it once. This is the first thing worth automating." },
  { area: "Depending on one person", key: true, ask: "If one person disappeared tomorrow for two weeks with zero notice, whose absence would halt operations?", hint: "Include yourself.", picks: ["Everything would stop", "Some work would stop", "Someone else could cover"], listen: "A long pause here often points to the real problem. It is often the owner.", fix: "List what only that person can do. Have them teach one item to someone else each week, starting with the one that stops cash." },
  { area: "Software", ask: "Which software tools are you paying for that nobody logs into, and which single tool would stop the company if it went down?", hint: "Look at your last card or bank statement.", picks: ["I’m not sure what we pay for", "I know, but we have no back-up plan", "I know, and we could manage a day without any of them"], listen: "Open the bank statement together if they agree.", fix: "List every tool, its cost and who used it this month. Cancel what nobody used. For the one you can’t lose, write down what you would do for a day without it." },
  { area: "Hidden records", key: true, ask: "Which spreadsheet, WhatsApp group, or manual tracker would cause panic if it vanished today?", hint: "Where do you look when a customer asks about an order?", picks: ["There is one, with no copy", "There is one, and it is backed up", "None. Our records are in a proper system"], listen: "A long pause here often points to the real problem. Ask them to show it to you.", fix: "Make a copy today. Then move what it holds into one shared list that more than one person can open." },
  { area: "What breaks first", ask: "If order volume doubled tomorrow morning, what breaks first—lead generation, fulfillment, customer support, or cash flow?", hint: "Think of your busiest week so far. What went wrong first?", picks: ["Finding customers", "Making and delivering orders", "Answering customers", "Cash"], listen: "This is the limit on growth. Check it against questions 4, 7 and 9.", fix: "" },
];
const LIMITS = [
  "Finding customers limits you. Before spending on anything else, ask your last ten customers how they found you, and do more of what worked.",
  "Making and delivering orders limits you. More customers would only mean more late orders, so work out how many you can finish in a week and promise dates from that number.",
  "Answering customers limits you. Write replies to the five questions you get most, and tell customers about their order before they ask.",
  "Cash limits you. Growth would make it worse, so ask for deposits and collect what is owed before taking on bigger orders.",
];
export const TEXT_MAX = 1500;

export function diagnose(answers: Answer[]) {
  if (answers.length !== QUESTIONS.length || answers.some((a, i) => !QUESTIONS[i].picks[a?.pick])) return null;
  const parts = QUESTIONS.slice(0, 9).map((q, i) => ({ number: i + 1, area: q.area, points: answers[i].pick, said: answers[i].text, picked: q.picks[answers[i].pick], fix: q.fix, key: !!q.key }));
  const sorted = [...parts].sort((a, b) => a.points - b.points || Number(b.key) - Number(a.key) || a.number - b.number);
  return {
    score: Math.round((parts.reduce((t, p) => t + p.points, 0) / 18) * 100),
    limit: { name: QUESTIONS[9].picks[answers[9].pick], text: LIMITS[answers[9].pick], said: answers[9].text },
    /** At most three, and only what needs work. */
    first: sorted.filter((p) => p.points < 2).slice(0, 3),
    parts,
  };
}
