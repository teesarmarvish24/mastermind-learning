const NAMES = { solutions: "Mastermind Solutions", learning: "Mastermind Learning", scaleup: "Mastermind ScaleUp", "simulation-mastery": "Mastermind Simulation Mastery" };
export type LogoName = keyof typeof NAMES;

/** The owner’s logos. They are white and orange, so they always sit on navy. */
export default function Logo({ name, className = "" }: { name: LogoName; className?: string }) {
  const [w, h] = name === "solutions" ? [2115, 535] : [2120, 640];
  // eslint-disable-next-line @next/next/no-img-element -- drawings need no resizing
  return <img src={`/brand/${name}.svg`} alt={NAMES[name]} width={w} height={h} className={className} />;
}
