"use client";

import Link from "next/link";
import { useState } from "react";

export default function CourseSearch({ lessons }: { lessons: { id: string; title: string; course: string; href: string }[] }) {
  const [text, setText] = useState("");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? lessons.filter((l) => words.every((w) => `${l.title} ${l.course}`.toLowerCase().includes(w))).slice(0, 12) : [];
  return (
    <section className="panel">
      <label className="label">Find a lesson<input type="search" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} className="field" /></label>
      <p role="status" className="sr-only">{words.length ? `${found.length} found` : ""}</p>
      {words.length > 0 && (found.length ? <ul className="mt-4 divide-y divide-navy-200">{found.map((l) => <li key={l.id}><Link href={l.href} className="focus-ring block py-3 break-words"><span className="font-semibold underline underline-offset-4">{l.title}</span> <span className="text-navy-700">{l.course}</span></Link></li>)}</ul> : <p className="mt-4">No lesson has those words in its title.</p>)}
    </section>
  );
}
