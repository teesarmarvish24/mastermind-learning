import { Memory } from "@/components/scenes";

/** Log-in and sign-up: the form beside a picture of what practice does. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2 lg:min-h-[calc(100svh-4rem)]">
      <div className="hidden lg:flex flex-col justify-center bg-navy-50 px-16"><Memory className="w-full max-w-lg mx-auto" /><p className="title-mid max-w-lg mx-auto w-full mt-6">A little practice, often, keeps it in your head.</p></div>
      <div className="self-center">{children}</div>
    </div>
  );
}
