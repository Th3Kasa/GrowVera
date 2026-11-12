import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCTA from "@/components/MobileStickyCTA";
import AttributionCapture from "@/components/AttributionCapture";
import { SITE, SITE_URL, structuredData } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

// Self-hosted (latin subset, SIL OFL 1.1; see app/fonts/LICENSE-*.txt) so builds
// never fetch fonts from Google. Files come from @fontsource/outfit and @fontsource/dm-sans.
const cabinet = localFont({
  src: [
    { path: "./fonts/outfit-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/outfit-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/outfit-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "./fonts/outfit-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-cabinet",
  display: "swap",
  fallback: ["sans-serif"],
});

const satoshi = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
  fallback: ["sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.title} | ${SITE.name}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    siteName: SITE.name,
    locale: "en_AU",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

const paidAudit = paidAuditEnabled();
const orgJsonLd = structuredData(paidAudit);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={`${cabinet.variable} ${satoshi.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <AttributionCapture />
        <a className="skip-link" href="#content">Skip to content</a>
        <Navbar paidAudit={paidAudit} />
        <main id="content">{children}</main>
        <Footer paidAudit={paidAudit} />
        <MobileStickyCTA paidAudit={paidAudit} />
      </body>
    </html>
  );
}
