import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Stage from "../stage/Stage";

/** The frame around every free tool: title, one line of help, the tool, then how it works it out. */
export default function ToolPage({ back, title, text, how, children }: { back: [href: string, label: string]; title: string; text: string; how: string[]; children: React.ReactNode }) {
  const stage = ({ "/learning": "book", "/scaleup": "stairs" } as const)[back[0]] ?? "truss";
  return (
    <>
      <div className={`on-navy relative overflow-hidden ${back[0] === "/scaleup" ? "print:hidden" : ""}`}>
        <div aria-hidden="true" className="glow absolute inset-0 print:hidden" />
        <div className="wrap relative grid lg:grid-cols-[7fr_5fr] items-center">
          <div className="enter py-10 lg:py-16">
            <Link href={back[0]} className="focus-ring inline-flex items-center gap-2 py-2 font-semibold print:hidden"><ArrowLeft aria-hidden="true" size={19} />{back[1]}</Link>
            <h1 className="title-page mt-4">{title}</h1>
            <p className="text-xl text-navy-100 mt-5 max-w-[40rem] leading-relaxed">{text}</p>
          </div>
          <Stage name={stage} className="hidden lg:block h-[23rem] print:!hidden" />
        </div>
      </div>
      <div className="wrap py-8 lg:py-12 print:p-0">
        {children}
        <section className="mt-12 max-w-[52rem] print:hidden">
          <h2 className="title-mid">How this works</h2>
          {how.map((line) => <p key={line} className="text-lg text-navy-900 leading-relaxed mt-3">{line}</p>)}
        </section>
      </div>
    </>
  );
}
