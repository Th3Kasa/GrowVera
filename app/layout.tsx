import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCTA from "@/components/MobileStickyCTA";
import AttributionCapture from "@/components/AttributionCapture";
import HideOnFocusPages from "@/components/ChromeGate";
import { SITE, SITE_URL, structuredData } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

// Self-hosted (latin subset, SIL OFL 1.1; see app/fonts/LICENSE-*.txt) so builds
// never fetch fonts from Google. Bricolage Grotesque (variable weight axis) comes
// from @fontsource-variable/bricolage-grotesque, DM Sans from @fontsource/dm-sans.
const displayFont = localFont({
  src: [{ path: "./fonts/bricolage-grotesque-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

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
  return (
    <html lang="en-AU" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <AttributionCapture />
        <a className="skip-link" href="#content">Skip to content</a>
        <Navbar paidAudit={paidAudit} />
        <main id="content">{children}</main>
        <HideOnFocusPages>
          <Footer paidAudit={paidAudit} />
        </HideOnFocusPages>
        <MobileStickyCTA paidAudit={paidAudit} />
      </body>
    </html>
  );
}
