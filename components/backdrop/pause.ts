/** Remembers whether the visitor stopped the moving background. */
const KEY = "background-paused";
const listeners = new Set<() => void>();
let paused: boolean | null = null;

export function isPaused() {
  if (paused === null) {
    try { paused = localStorage.getItem(KEY) === "yes"; } catch { paused = false; }
  }
  return paused;
}
export function setPaused(next: boolean) {
  paused = next;
  try { localStorage.setItem(KEY, next ? "yes" : "no"); } catch { /* private window: it lasts for this visit */ }
  listeners.forEach((tell) => tell());
}
export function onPauseChange(tell: () => void) {
  listeners.add(tell);
  return () => { listeners.delete(tell); };
}
