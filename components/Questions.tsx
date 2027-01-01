/** Questions that open in place. Works without JavaScript. */
export default function Questions({ items }: { items: [string, string][] }) {
  return (
    <div className="border-t-2 border-navy-950">
      {items.map(([q, a], i) => (
        <details key={q} open={i === 0} className="group border-b border-navy-200">
          <summary className="focus-ring flex justify-between items-start gap-6 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-display text-xl sm:text-2xl font-semibold leading-snug">
            {q}<span aria-hidden="true" className="text-bronze-dark text-3xl leading-none transition-transform duration-200 group-open:rotate-45">+</span>
          </summary>
          <p className="text-navy-700 text-lg leading-relaxed pb-7 max-w-[65ch]">{a}</p>
        </details>
      ))}
    </div>
  );
}
