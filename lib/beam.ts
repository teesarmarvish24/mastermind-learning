/** Straight elastic beams (Euler-Bernoulli). Everything is in newtons, metres and pascals. */
export const SUPPORTS = { simple: "Resting on two supports", cantilever: "Fixed at one end", fixed: "Fixed at both ends" } as const;
export const LOADS = { point: "One load", spread: "Spread evenly along it" } as const;
export type Support = keyof typeof SUPPORTS;
export type Load = keyof typeof LOADS;

/** Typical values. `limit` is yield strength for metals and bending strength for timber. */
export const MATERIALS = {
  steel: { name: "Structural steel S275", modulus: 210e9, limit: 275e6 },
  aluminium: { name: "Aluminium 6061-T6", modulus: 68.9e9, limit: 276e6 },
  titanium: { name: "Titanium Ti-6Al-4V", modulus: 113.8e9, limit: 880e6 },
  timber: { name: "Softwood timber C24", modulus: 11e9, limit: 24e6 },
} as const;

export type Section =
  | { shape: "rectangle"; width: number; height: number }
  | { shape: "rod"; diameter: number }
  | { shape: "tube"; diameter: number; wall: number }
  | { shape: "ibeam"; width: number; height: number; web: number; flange: number };

/** Second moment of area, and the full height of the section. Null when the sizes cannot exist. */
export function section(s: Section): { inertia: number; height: number; area: number } | null {
  if (Object.values(s).some((v) => typeof v === "number" && !(v > 0))) return null;
  switch (s.shape) {
    case "rectangle": return { inertia: (s.width * s.height ** 3) / 12, height: s.height, area: s.width * s.height };
    case "rod": return { inertia: (Math.PI * s.diameter ** 4) / 64, height: s.diameter, area: (Math.PI * s.diameter ** 2) / 4 };
    case "tube": {
      const inside = s.diameter - 2 * s.wall;
      return inside <= 0 ? null : { inertia: (Math.PI * (s.diameter ** 4 - inside ** 4)) / 64, height: s.diameter, area: (Math.PI * (s.diameter ** 2 - inside ** 2)) / 4 };
    }
    case "ibeam": {
      const gap = s.height - 2 * s.flange;
      if (gap <= 0 || s.web > s.width) return null;
      return { inertia: (s.width * s.height ** 3 - (s.width - s.web) * gap ** 3) / 12, height: s.height, area: 2 * s.width * s.flange + s.web * gap };
    }
  }
}

/** Bending moment (sagging is positive) and downward movement, x metres from the left. `force` is the whole load. */
export function at(support: Support, load: Load, force: number, L: number, EI: number, x: number): { moment: number; drop: number } {
  const w = force / L;
  if (support === "cantilever") return load === "point"
    ? { moment: -force * (L - x), drop: (force * x * x * (3 * L - x)) / (6 * EI) }
    : { moment: (-w * (L - x) ** 2) / 2, drop: (w * x * x * (6 * L * L - 4 * L * x + x * x)) / (24 * EI) };
  const n = Math.min(x, L - x); // both of these are the same from either end
  if (support === "simple") return load === "point"
    ? { moment: (force * n) / 2, drop: (force * n * (3 * L * L - 4 * n * n)) / (48 * EI) }
    : { moment: (w * n * (L - n)) / 2, drop: (w * n * (L ** 3 - 2 * L * n * n + n ** 3)) / (24 * EI) };
  return load === "point"
    ? { moment: (force * (4 * n - L)) / 8, drop: (force * n * n * (3 * L - 4 * n)) / (48 * EI) }
    : { moment: (w * (6 * L * n - 6 * n * n - L * L)) / 12, drop: (w * n * n * (L - n) ** 2) / (24 * EI) };
}

export function solve(input: { support: Support; load: Load; force: number; length: number; material: keyof typeof MATERIALS; section: Section }) {
  const shape = section(input.section), { modulus, limit } = MATERIALS[input.material];
  if (!shape || !(input.length > 0) || !(input.force >= 0)) return null;
  const EI = modulus * shape.inertia, steps = 80;
  const points = Array.from({ length: steps + 1 }, (_, i) => { const x = (input.length * i) / steps; return { x, ...at(input.support, input.load, input.force, input.length, EI, x) }; });
  const moment = Math.max(...points.map((p) => Math.abs(p.moment))), drop = Math.max(...points.map((p) => p.drop));
  const stress = (moment * shape.height) / 2 / shape.inertia;
  return { points, moment, drop, stress, safety: stress ? limit / stress : Infinity, inertia: shape.inertia, span: input.length / drop, slender: input.length / shape.height };
}
