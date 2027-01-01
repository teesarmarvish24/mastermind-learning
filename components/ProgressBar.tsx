export default function ProgressBar({ done, total }: { done: number; total: number }) {
  if (!total) return <p className="text-navy-700">Lessons are being added</p>;
  return (
    <div>
      <p className="text-navy-800 tabular-nums">{done} of {total} lessons finished</p>
      <div aria-hidden="true" className="h-1.5 bg-navy-100 mt-2"><div className="h-full bg-navy-800 origin-left" style={{ transform: `scaleX(${total ? done / total : 0})` }} /></div>
    </div>
  );
}
