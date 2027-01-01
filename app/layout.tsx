import type { Metadata } from "next";
import { Schibsted_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-config";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Backdrop from "@/components/backdrop/Backdrop";
import SmoothScroll from "@/components/motion/SmoothScroll";

const heading = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Mastermind Solutions", template: "%s" },
  description: "Online tutorials, business systems and Ansys training.",
  openGraph: { siteName: "Mastermind Solutions", type: "website", locale: "en_GB" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${heading.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-white focus:p-4">Skip to the page</a>
        <Backdrop />
        <SmoothScroll />
        <Navbar />
        <main id="main" className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
