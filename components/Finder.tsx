"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { find, placesFor } from "@/lib/find";
import { SITES, type Site } from "@/lib/sites";

/** Search inside one organisation. Opens with the button, with / or with Ctrl K. */
export default function Finder({ site }: { site: Site }) {
  const places = placesFor(site);
  const box = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null);
  const [typed, setTyped] = useState(""), [at, setAt] = useState(0);
  const found = find(typed, typed ? places : places.slice(0, 7));
  const open = () => { setTyped(""); setAt(0); box.current?.showModal(); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const busy = (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !busy)) { e.preventDefault(); if (!box.current?.open) open(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && found.length) { e.preventDefault(); const next = (at + step + found.length) % found.length; setAt(next); list.current?.children[next]?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); list.current?.children[at]?.querySelector("a")?.click(); }
  };
  return (
    <>
      <button type="button" onClick={open} aria-label="Search" className="focus-ring h-11 min-w-11 px-3 inline-flex items-center justify-center gap-2 font-semibold"><Search aria-hidden="true" size={21} /></button>
      <dialog ref={box} aria-label="Search the site" data-lenis-prevent onClick={(e) => { if (e.target === box.current) box.current?.close(); }} className="finder bg-white text-navy-950 rounded-xl w-[min(40rem,calc(100vw-1.5rem))] mt-[9vh] mb-auto p-0 open:animate-[answer_.25s_ease-out]">
        <div className="flex items-center gap-3 px-5 border-b border-navy-200">
          <Search aria-hidden="true" className="text-navy-600 shrink-0" />
          <input autoFocus value={typed} onChange={(e) => { setTyped(e.target.value); setAt(0); }} onKeyDown={onKey} placeholder="What are you looking for?" role="combobox" aria-expanded="true" aria-controls="found" aria-activedescendant={found.length ? `found-${at}` : undefined} aria-label="What are you looking for?" className="w-full min-w-0 h-[4.25rem] text-xl outline-none placeholder:text-navy-600" />
          <button type="button" onClick={() => box.current?.close()} className="focus-ring py-2 font-semibold underline underline-offset-4">Close</button>
        </div>
        <ul ref={list} id="found" role="listbox" aria-label="Results" className="max-h-[56vh] overflow-y-auto p-2">
          {found.map((p, i) => (
            <li key={p.href} id={`found-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)}>
              <Link href={p.href} tabIndex={-1} onClick={() => box.current?.close()} className={`block rounded-lg px-4 py-3 ${i === at ? "bg-navy-800 text-white" : ""}`}><span className="font-display text-xl">{p.name}</span><span className={`block ${i === at ? "text-navy-200" : "text-navy-700"}`}>{p.about}</span></Link>
            </li>
          ))}
        </ul>
        {!found.length && <p role="status" className="px-5 pb-6 pt-3 text-lg">Nothing matches that. <Link href={`${SITES[site].home}#enquire`} onClick={() => box.current?.close()} className="plain-link">Ask us instead</Link></p>}
      </dialog>
    </>
  );
}
