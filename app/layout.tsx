import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCTA from "@/components/MobileStickyCTA";

const cabinet = Outfit({
  subsets: ["latin"],
  variable: "--font-cabinet",
  display: "swap",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const satoshi = DM_Sans({
  subsets: ["latin"],
  variable: "--font-satoshi",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GrowVera — Be the business AI recommends.",
  description:
    "We find out whether ChatGPT, Grok, Perplexity and Gemini recommend your business when customers ask, then get you recommended. Free AI visibility check, A$149 full audit, and a Fix Sprint with a 60-day doubling guarantee. For Australian trades and local businesses.",
  keywords:
    "AEO Australia, answer engine optimisation, GEO, AI search visibility, ChatGPT recommendations for tradies, get recommended by ChatGPT, local AI SEO Sydney, GrowVera",
  metadataBase: new URL("https://growvera.com.au"),
  openGraph: {
    title: "GrowVera — Be the business AI recommends.",
    description:
    "We find out whether ChatGPT, Grok, Perplexity and Gemini recommend your business when customers ask, then get you recommended. Free AI visibility check, A$149 full audit, and a Fix Sprint with a 60-day doubling guarantee. For Australian trades and local businesses.",
    url: "https://growvera.com.au",
    siteName: "GrowVera",
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GrowVera — Be the business AI recommends.",
    description:
    "We find out whether ChatGPT, Grok, Perplexity and Gemini recommend your business when customers ask, then get you recommended. Free AI visibility check, A$149 full audit, and a Fix Sprint with a 60-day doubling guarantee. For Australian trades and local businesses.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={`${cabinet.variable} ${satoshi.variable}`}>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <MobileStickyCTA />
      </body>
    </html>
  );
}
