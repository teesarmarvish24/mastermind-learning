import type { Metadata } from "next";
import { EB_Garamond, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-config";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTurn from "@/components/motion/PageTurn";
import SmoothScroll from "@/components/motion/SmoothScroll";

// A book serif close to the lettering of the logos, and a clear, warm face for reading
const heading = EB_Garamond({ subsets: ["latin"], weight: ["500"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const text = Nunito_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Mastermind Solutions", template: "%s" },
  description: "Online tutorials, business systems and Ansys training.",
  openGraph: { siteName: "Mastermind Solutions", type: "website", locale: "en_GB" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${text.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-white focus:p-4">Skip to the page</a>
        <SmoothScroll />
        <Navbar />
        <main id="main" className="flex-1 pt-[5rem]">{children}</main>
        <Footer />
        <PageTurn />
      </body>
    </html>
  );
}
