import { showTime } from "@/lib/days";
import type { LiveClass } from "@/lib/learning";

/** Coming classes, with the next one set out first. */
export default function Timetable({ classes, home }: { classes: LiveClass[]; home: string }) {
  const next = classes.find((c) => !c.cancelled);
  if (!classes.length) return <p className="text-navy-800">No live class is planned in your plan right now.</p>;
  return (
    <>
      {next && (
        <div className="bg-navy-800 text-white rounded-xl p-5 sm:p-7 mb-4">
          <p className="text-navy-100">Next live class, {next.minutes} minutes</p>
          <p className="title-mid mt-1">{showTime(next.starts_at)}</p>
          <p className="text-lg break-words">{next.title}</p>
          <div className="flex flex-wrap gap-3 mt-5">
            <a href={next.join_url} target="_blank" rel="noopener noreferrer" className="btn focus-ring !bg-white !text-navy-950 !border-white">Join class</a>
            <a href={`${home}/class/${next.id}`} className="btn btn-plain focus-ring !text-white !border-navy-400">Add to calendar</a>
          </div>
        </div>
      )}
      <ul className="divide-y divide-navy-200">
        {classes.filter((c) => c !== next).map((c) => (
          <li key={c.id} className="py-3 flex flex-wrap justify-between gap-x-4">
            <span className={`min-w-0 break-words ${c.cancelled ? "line-through" : ""}`}><span className="font-semibold">{showTime(c.starts_at)}</span> {c.title}</span>
            {c.cancelled ? <span className="text-navy-800">Cancelled</span> : <a href={`${home}/class/${c.id}`} className="focus-ring underline">Add to calendar</a>}
          </li>
        ))}
      </ul>
      <p className="text-sm text-navy-700 mt-3">Times are in Lagos time.</p>
    </>
  );
}
