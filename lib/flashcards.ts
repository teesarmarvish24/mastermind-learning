import { addDays } from "./days";

/** Cards you get right come back after longer and longer gaps. A wrong one starts again. */
export const GAPS = [1, 3, 7, 16, 35];
export type Card = { id: string; front: string; back: string; /** How many times in a row it was right. */ box: number; due: string };
export const review = (card: Card, right: boolean, today: string): Card => {
  const box = right ? Math.min(card.box + 1, GAPS.length) : 0;
  return { ...card, box, due: right ? addDays(today, GAPS[box - 1]) : today };
};
export const dueNow = (cards: Card[], today: string) => cards.filter((c) => c.due <= today).sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box);
/** Reads "question = answer" lines. A line without both sides is given back, so it can be corrected. */
export function readCards(text: string) {
  const cards: { front: string; back: string }[] = [], skipped: string[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    // " = " first, so that an equation such as "Ohm's law = V=IR" is split in the right place
    const at = line.includes(" = ") ? line.indexOf(" = ") + 1 : line.indexOf("="), front = at < 0 ? "" : line.slice(0, at).trim(), back = line.slice(at + 1).trim();
    if (front && back && at > 0) cards.push({ front: front.slice(0, 300), back: back.slice(0, 600) }); else skipped.push(line);
  }
  return { cards, skipped };
}
