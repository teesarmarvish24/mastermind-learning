/** Questions that open in place. Works without JavaScript. */
export default function Questions({ items }: { items: [string, string][] }) {
  return (
    <div className="clear border-t border-navy-300">
      {items.map(([q, a]) => (
        <details key={q} className="group border-b border-navy-300">
          <summary className="focus-ring flex justify-between items-start gap-6 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden title-small">
            {q}<span aria-hidden="true" className="text-navy-600 text-3xl leading-none transition-transform duration-200 group-open:rotate-45">+</span>
          </summary>
          <p className="text-navy-900 text-lg leading-relaxed pb-6 max-w-[65ch]">{a}</p>
        </details>
      ))}
    </div>
  );
}
