"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITES, siteForPath } from "@/lib/sites";

export function NotFoundPage() {
  const { home, name } = SITES[siteForPath(usePathname() || "/")];
  return (
    <div className="wrap py-20 lg:py-32">
      <h1 className="title-page">We can’t find that page</h1>
      <p className="text-lg mt-4 max-w-[34rem]">The address may have changed, or you may need to log in with a different account to see it.</p>
      <Link href={home} className="btn btn-navy focus-ring mt-8">Go to {name}</Link>
    </div>
  );
}

export function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-20 lg:py-32">
      <h1 className="title-page">This page did not load</h1>
      <p className="text-lg mt-4 max-w-[34rem]">Something went wrong on our side or with the connection. Nothing you saved has been lost.</p>
      <button type="button" onClick={reset} className="btn btn-navy focus-ring mt-8">Try again</button>
    </div>
  );
}
