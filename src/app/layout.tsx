import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AttributionCapture from "@/components/AttributionCapture";
import ClarityScript from "@/components/ClarityScript";
import HideOnFocusPages from "@/components/ChromeGate";
import MobileActionBar from "@/components/MobileActionBar";
import MotionScript from "@/components/motion/MotionScript";
import { SITE, SITE_URL, structuredData } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

// Self-hosted (latin subset, SIL OFL 1.1; see src/app/fonts/LICENSE-DM-Sans.txt and
// LICENSE-Barlow.txt) so builds never fetch fonts from Google. DM Sans for body and UI;
// Barlow (a grotesk drawn from highway signage) for headlines, prices and figures.
const bodyFont = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const displayFont = localFont({
  src: [
    { path: "./fonts/barlow-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/barlow-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/barlow-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-heading",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

/** Light mode only: no dark theme, and browsers are asked not to auto-darken. */
export const viewport: Viewport = { colorScheme: "only light", themeColor: "#FAFAF7" };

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
  // MotionScript adds "gv-motion" to <html> before hydration, so its class differs from the server HTML on purpose.
  return (
    <html lang="en-AU" className={`${bodyFont.variable} ${displayFont.variable}`} suppressHydrationWarning>
      <head>
        <MotionScript />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <AttributionCapture />
        <ClarityScript />
        <a className="skip-link" href="#content">Skip to content</a>
        <Navbar />
        <main id="content">{children}</main>
        <MobileActionBar />
        <HideOnFocusPages>
          <Footer />
        </HideOnFocusPages>
      </body>
    </html>
  );
}
