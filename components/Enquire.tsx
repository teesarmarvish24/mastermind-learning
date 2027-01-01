import LeadForm from "./LeadForm";

export default function Enquire({ id = "enquire", title, text, kind, children }: { id?: string; title: string; text: string; kind?: React.ComponentProps<typeof LeadForm>["kind"]; children?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 wrap py-14 lg:py-20 grid lg:grid-cols-[4fr_7fr] gap-8 lg:gap-16">
      <div className="clear self-start"><h2 className="title-mid">{title}</h2><p className="text-lg text-navy-900 mt-3 max-w-[28rem]">{text}</p>{children}</div>
      <div className="panel"><LeadForm kind={kind} /></div>
    </section>
  );
}
