import Stage from "./stage/Stage";

/** Log-in and sign-up: the form on white, beside the open book on a wide screen. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100svh-5rem)]">
      <div className="bg-white grid content-center">{children}</div>
      <div className="on-navy relative hidden lg:block"><div aria-hidden="true" className="glow absolute inset-0" /><Stage name="book" className="!sticky top-[5rem] h-[calc(100svh-5rem)]" /></div>
    </div>
  );
}
