import Link from "next/link";

/** The frame around every free tool: title, one line of help, the tool, then how it works it out. */
export default function ToolPage({ back, title, text, how, children }: { back: [href: string, label: string]; title: string; text: string; how: string[]; children: React.ReactNode }) {
  return (
    <div className="wrap py-10 lg:py-14">
      <div className="clear w-fit mb-10"><Link href={back[0]} className="focus-ring inline-block py-2 text-navy-800 underline underline-offset-4 print:hidden">{back[1]}</Link>
      <h1 className="title-page mt-3">{title}</h1>
      <p className="text-lg text-navy-900 mt-4 max-w-[44rem]">{text}</p></div>
      {children}
      <section className="panel mt-10 max-w-[52rem] print:hidden">
        <h2 className="title-small">How this works</h2>
        {how.map((line) => <p key={line} className="text-navy-900 leading-relaxed mt-3">{line}</p>)}
      </section>
    </div>
  );
}
