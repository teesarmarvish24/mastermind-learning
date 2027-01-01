import { addTask, changeTask } from "@/app/scaleup/portal/actions";
import ActionForm from "@/components/ActionForm";
import type { Task } from "@/lib/business";

/** A to-do list shared by a business and ScaleUp. */
export default function Tasks({ tasks, business, checklist = false }: { tasks: Task[]; business: string; /** The fixed list of a growth stage: things can be ticked, not added or removed. */ checklist?: boolean }) {
  const change = (id: string, to: "done" | "open" | "gone", label: string) => <ActionForm action={changeTask} label={label} quiet><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /></ActionForm>;
  return (
    <>
      {tasks.length > 0 && <ul className={`divide-y divide-navy-200 border-y border-navy-200 ${checklist ? "" : "mb-6"}`}>{[...tasks].sort((a, b) => Number(a.done) - Number(b.done)).map((t) => <li key={t.id} className="py-3 sm:flex items-start justify-between gap-6"><span className={`block py-2 min-w-0 break-words ${t.done ? "line-through text-navy-700" : ""}`}>{t.title}{t.done && <span className="sr-only"> (done)</span>}</span><span className="flex shrink-0">{t.done ? change(t.id, "open", "Not done") : change(t.id, "done", "Done")}{!checklist && change(t.id, "gone", "Remove")}</span></li>)}</ul>}
      {!checklist && <ActionForm action={addTask} label="Add" clear className="flex flex-wrap items-end gap-3"><input type="hidden" name="business_id" value={business} /><label className="label grow">Something to do<input name="title" required maxLength={300} className="field" /></label></ActionForm>}
    </>
  );
}
