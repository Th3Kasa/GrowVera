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
  title: "GrowVera: SEO, Voice, and AI Solutions for Australian Trades",
  description:
    "SEO & AEO agency that wins jobs through phone visibility, voice search, and AI answers. We help Australian plumbers, electricians, and tradies capture every call, rank in Google, and win from voice assistants. Free strategic audit available.",
  keywords:
    "SEO for tradies Australia, AEO agency Sydney, voice search optimisation plumbers, missed call recovery for electricians, Google Business Profile SEO, AI call answering for trades, 24/7 lead capture for plumbers, GrowVera SEO agency, local service SEO Australia",
  metadataBase: new URL("https://growvera.com.au"),
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "GrowVera: SEO & Voice Search Strategy for Australian Trades",
    description:
      "We're Australia's SEO & AEO agency for trades. Capture missed calls, dominate Google Maps, and win from voice assistants. Free strategic audit for plumbers, electricians, and local services. We handle phone, web, and voice visibility.",
    url: "https://growvera.com.au",
    siteName: "GrowVera",
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GrowVera: SEO Agency for Australian Trades",
    description:
      "SEO, Voice Search & AI solutions that win jobs. We help plumbers and electricians capture calls, rank in Google, and win from voice assistants. Free strategic audit available.",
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
