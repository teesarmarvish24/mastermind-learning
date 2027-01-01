import { addTask } from "@/app/business/actions";
import ActionForm from "@/app/tutorials/manage/ActionForm";
import { diagnose, QUESTIONS, type Answer } from "@/lib/diagnosis";

/** What the ten answers say: the limit on growth, what to fix first, then every answer. */
export default function Report({ answers, business, tasks }: { answers: Answer[]; business: string; tasks: string[] }) {
  const result = diagnose(answers);
  if (!result) return <p>These answers can’t be read. Please do the diagnosis again.</p>;
  return (
    <div className="space-y-8">
      <section className="on-navy rounded-xl p-6 sm:p-10 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
        <div><p className="text-navy-100 text-lg">What limits you now</p><h2 className="title-big mt-1"><em>{result.limit.name}</em></h2><p className="text-lg mt-4 max-w-[40rem]">{result.limit.text}</p></div>
        <p className="text-navy-100">Score<span className="block font-display text-6xl text-white leading-none mt-1">{result.score}<span className="text-2xl"> of 100</span></span></p>
      </section>
      <section className="panel">
        <h2 className="title-mid mb-2">{result.first.length ? "Fix these first" : "Nothing urgent"}</h2>
        {!result.first.length && <p className="text-lg">You gave the strongest answer to all nine questions. Work on the limit above.</p>}
        <ol className="divide-y divide-navy-200">
          {result.first.map((p, i) => (
            <li key={p.number} className="py-6 grid sm:grid-cols-[3rem_1fr] gap-x-4">
              <span aria-hidden="true" className="font-display text-4xl leading-none text-accent">{i + 1}</span>
              <div><h3 className="title-small">{p.area}</h3><p className="text-navy-700 mt-1">You answered: {p.picked}</p><p className="text-lg mt-3 max-w-[44rem]">{p.fix}</p>
                {tasks.includes(p.fix) ? <p className="mt-3 font-semibold">On the to-do list</p> : <div className="mt-3"><ActionForm action={addTask} label="Add to the to-do list" quiet><input type="hidden" name="business_id" value={business} /><input type="hidden" name="title" value={p.fix} /></ActionForm></div>}</div>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel">
        <h2 className="title-mid mb-4">All ten answers</h2>
        <ol className="divide-y divide-navy-200">{QUESTIONS.map((q, i) => <li key={q.area} className="py-5"><h3 className="font-semibold text-lg">{i + 1}. {q.area}</h3><p className="text-navy-700 mt-1">{q.ask}</p><p className="mt-2 font-semibold">{q.picks[answers[i].pick]}</p>{answers[i].text && <p className="mt-1 whitespace-pre-line break-words">{answers[i].text}</p>}</li>)}</ol>
      </section>
    </div>
  );
}
