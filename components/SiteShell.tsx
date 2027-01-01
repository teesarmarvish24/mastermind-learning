import { SITES, type Site } from "@/lib/sites";
import Footer from "./Footer";
import Nav from "./Nav";

/** The frame of one organisation: its colours, menu and footer. Nothing from another organisation is inside it. */
export default function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  return (
    <div data-site={site} data-tint={site} className="min-h-screen flex flex-col bg-navy-50 text-navy-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-white focus:p-4">Skip to the page</a>
      <Nav site={site} />
      <main id="main" className="flex-1 pt-[5rem]">{children}</main>
      <Footer site={site} name={SITES[site].name} />
    </div>
  );
}
