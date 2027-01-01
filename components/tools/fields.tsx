"use client";

/** A number box with its unit. Keeps what was typed, so a half-typed number is never rewritten. */
export function NumberField({ label, unit, value, onChange, min = 0, max, step = "any" }: { label: string; unit?: string; value: string; onChange: (v: string) => void; min?: number; max?: number; step?: number | "any" }) {
  const bad = value !== "" && !(Number(value) >= min && (max === undefined || Number(value) <= max));
  return (
    <label className="label">
      {label}{unit && <span className="font-normal text-navy-700"> ({unit})</span>}
      <input type="number" inputMode="decimal" min={min} max={max} step={step} value={value} aria-invalid={bad || undefined} onChange={(e) => onChange(e.target.value)} className="field tabular-nums aria-[invalid]:border-red-700" />
    </label>
  );
}

export function SelectField<K extends string>({ label, value, onChange, options }: { label: string; value: K; onChange: (v: K) => void; options: Record<K, string> }) {
  return (
    <label className="label">{label}
      <select value={value} onChange={(e) => onChange(e.target.value as K)} className="field">{(Object.entries(options) as [K, string][]).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select>
    </label>
  );
}

/** Results as name and value pairs. */
export function Results({ items }: { items: [string, React.ReactNode, string?][] }) {
  return (
    <dl className="divide-y divide-navy-200 border-y border-navy-200">
      {items.map(([name, value, note]) => (
        <div key={name} className="py-3.5 flex flex-wrap items-baseline justify-between gap-x-6">
          <dt className="text-navy-800">{name}</dt><dd className="font-semibold text-lg tabular-nums">{value}</dd>
          {note && <dd className="w-full text-navy-700">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Shortens a number to about three figures, without the "e+6" that calculators show. */
export const figure = (v: number) => (!Number.isFinite(v) ? "–" : v === 0 ? "0" : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-GB") : Number(v.toPrecision(3)).toString());

/** Saves text as a file on this device. */
export function download(name: string, text: string, type: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
