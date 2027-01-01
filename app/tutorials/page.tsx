import type { Metadata } from "next";
import Link from "next/link";
import { learningVisitor } from "@/lib/learning";

export const metadata: Metadata = { title: "Tutorials | Mastermind Learning", robots: { index: false } };

export default async function TutorialsPage() {
  const { supabase, role } = await learningVisitor("/tutorials");
  const { data: courses, error } = await supabase.from("courses").select("id, title, summary, published").order("created_at");
  if (error) throw new Error("Could not load courses", { cause: error });

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-display text-3xl font-semibold text-navy-950">Tutorials</h1>
        {role === "owner" && (
          <Link href="/tutorials/manage" className="focus-ring btn-press rounded-md bg-navy-800 text-white text-sm font-semibold px-5 py-2.5">Manage tutorials</Link>
        )}
      </div>
      {role === null ? (
        <p className="text-navy-700 max-w-xl leading-relaxed">
          Tutorials are for enrolled students. If you are enrolled, open the join link your tutor sent you while you are logged in.
          If you would like to enrol, <Link href="/contact" className="focus-ring underline font-semibold">send us a message</Link>.
        </p>
      ) : courses.length ? (
        <ul className="divide-y divide-navy-100 border-y border-navy-100">
          {courses.map((c) => (
            <li key={c.id}>
              <Link href={`/tutorials/${c.id}`} className="focus-ring block py-6">
                <h2 className="font-display text-xl font-semibold text-navy-950 break-words">{c.title}{!c.published && <span className="font-sans text-sm font-normal text-navy-600 ml-3">draft</span>}</h2>
                {c.summary && <p className="text-navy-600 mt-1.5 max-w-2xl break-words">{c.summary}</p>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-navy-700">You&rsquo;re in. No course has been published yet, so check back soon.</p>
      )}
    </div>
  );
}
