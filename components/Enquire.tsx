import LeadForm from "./LeadForm";

export default function Enquire({ id = "enquire", title, text, kind, children }: { id?: string; title: string; text: string; kind?: React.ComponentProps<typeof LeadForm>["kind"]; children?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 bg-navy-100">
      <div className="wrap py-16 lg:py-24 grid lg:grid-cols-[5fr_7fr] gap-8 lg:gap-16">
        <div><h2 className="title-big">{title}</h2><p className="text-xl text-navy-900 mt-5 max-w-[28rem] leading-relaxed">{text}</p>{children}</div>
        <div className="panel"><LeadForm kind={kind} /></div>
      </div>
    </section>
  );
}
