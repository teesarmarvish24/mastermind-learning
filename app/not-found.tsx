import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap py-20 lg:py-32">
      <h1 className="title-page clear w-fit">We can’t find that page</h1>
      <p className="text-lg mt-4 max-w-[34rem]">The address may have changed, or you may need to log in with a different account to see it.</p>
      <div className="flex flex-wrap gap-3 mt-8"><Link href="/" className="btn btn-navy focus-ring">Go to the homepage</Link><Link href="/contact" className="btn btn-plain focus-ring">Contact us</Link></div>
    </div>
  );
}
