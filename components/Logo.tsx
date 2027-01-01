import { SITES, type Site } from "@/lib/sites";

/** The owner’s logos. They are white and orange, so they always sit on a dark colour. */
export default function Logo({ name, className = "" }: { name: Site; className?: string }) {
  const [w, h] = name === "solutions" ? [2115, 535] : [2120, 640];
  // eslint-disable-next-line @next/next/no-img-element -- drawings need no resizing
  return <img src={`/brand/${name}.svg`} alt={SITES[name].name} width={w} height={h} className={className} />;
}
