/** Log-in and sign-up: the form on a plain panel over the moving background. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return <div className="px-5 py-12 lg:py-20 min-h-[calc(100svh-4rem)]"><div className="max-w-lg mx-auto bg-white border border-navy-200 [&>div]:py-10 sm:[&>div]:py-12">{children}</div></div>;
}
