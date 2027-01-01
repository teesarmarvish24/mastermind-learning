"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { today } from "./days";

const listeners = new Set<() => void>();
const memory = new Map<string, string>();
const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
function read(key: string) {
  if (!memory.has(key)) { try { const kept = localStorage.getItem(key); if (kept) memory.set(key, kept); } catch { /* storage is off */ } }
  return memory.get(key) ?? null;
}

/** State that is kept on this device. Anything saved that no longer makes sense is ignored. */
export function useSaved<T>(key: string, initial: T, valid: (v: unknown) => v is T) {
  const text = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo(() => {
    if (text) { try { const kept: unknown = JSON.parse(text); if (valid(kept)) return kept; } catch { /* damaged: start again */ } }
    return initial;
  }, [text, initial, valid]);
  const save = useCallback((next: T) => {
    const packed = JSON.stringify(next);
    memory.set(key, packed);
    try { localStorage.setItem(key, packed); } catch { /* kept for this visit only */ }
    listeners.forEach((tell) => tell());
  }, [key]);
  return [value, save] as const;
}

/** Today's date once the page is running; empty while it is being prepared on the server. */
export const useToday = () => useSyncExternalStore(subscribe, () => today(), () => "");
