export const FLUIDS = {
  air: { name: "Air at 15 °C", density: 1.225, viscosity: 1.789e-5 },
  water: { name: "Water at 20 °C", density: 998.2, viscosity: 1.002e-3 },
  oil: { name: "Engine oil SAE 30 at 40 °C", density: 875, viscosity: 0.09 },
} as const;

/**
 * Size of the first mesh layer at a wall, from flat-plate turbulent flow.
 * Friction: Cf = 0.026 / Re^(1/7). Layer thickness: 0.38 L / Re^(1/5) (White, Viscous Fluid Flow).
 */
export function firstLayer({ speed, length, density, viscosity, yPlus, growth }: { speed: number; length: number; density: number; viscosity: number; yPlus: number; growth: number }) {
  if (![speed, length, density, viscosity, yPlus].every((v) => v > 0) || !(growth > 1)) return null;
  const reynolds = (density * speed * length) / viscosity;
  const friction = 0.026 / reynolds ** (1 / 7);
  const wallShear = 0.5 * density * speed ** 2 * friction;
  const frictionSpeed = Math.sqrt(wallShear / density);
  const centre = (yPlus * viscosity) / (density * frictionSpeed);
  const height = 2 * centre, thickness = (0.38 * length) / reynolds ** 0.2;
  return { reynolds, friction, wallShear, frictionSpeed, centre, height, thickness, layers: Math.max(1, Math.ceil(Math.log(1 + (thickness * (growth - 1)) / height) / Math.log(growth))), turbulent: reynolds >= 5e5 };
}
