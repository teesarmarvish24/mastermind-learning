import { Check } from "lucide-react";
import { GROWTH, STAGES, type Stage } from "@/lib/growth";

/** The five growth stages as rising steps, like the stairs in the ScaleUp logo. `now` marks where a business is. */
export default function StageLadder({ now, dark = false }: { now?: Stage; dark?: boolean }) {
  const at = now ? STAGES.indexOf(now) : -1;
  return (
    <ol className="grid grid-cols-5 items-end gap-1 sm:gap-1.5" aria-label="The five growth stages">
      {STAGES.map((s, i) => {
        const past = i < at, here = i === at, look = here ? "bg-flame text-navy-950" : past ? (dark ? "bg-navy-500 text-white" : "bg-navy-700 text-white") : dark ? "bg-navy-800 text-navy-100" : "bg-navy-200 text-navy-800";
        return (
          <li key={s} aria-current={here ? "step" : undefined} className={`flex flex-col justify-between px-2 sm:px-3 py-3 ${look}`} style={{ height: `${5 + i * 1.9}rem` }}>
            <span className="font-display text-xl sm:text-2xl leading-none">{past ? <><Check aria-hidden="true" size={22} /><span className="sr-only">Done</span></> : i + 1}</span>
            <span className="font-semibold text-[0.72rem] min-[400px]:text-[0.8rem] sm:text-sm leading-tight">{GROWTH[s].name}</span>
          </li>
        );
      })}
    </ol>
  );
}
