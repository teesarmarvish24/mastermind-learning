import type { CSSProperties } from "react";

type Kind = "draw" | "pop" | "up" | "slide" | "growx" | "growy" | "fade";
/** One movement inside a Scene: what kind, when it starts and how long it takes, in seconds. */
export const move = (kind: Kind, at = 0, lasts = 0.5, from: { x?: number; y?: number; r?: number } = {}) => ({
  className: `mv ${kind}`,
  style: { "--d": `${at}s`, "--t": `${lasts}s`, "--x": `${from.x ?? 0}px`, "--y": `${from.y ?? 0}px`, "--r": `${from.r ?? 0}deg` } as CSSProperties,
});
