import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCTA from "@/components/MobileStickyCTA";
import AttributionCapture from "@/components/AttributionCapture";
import { SITE, SITE_URL, structuredData } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

const cabinet = Outfit({
  subsets: ["latin"],
  variable: "--font-cabinet",
  display: "swap",
  weight: ["600", "700", "800", "900"],
});

const satoshi = DM_Sans({
  subsets: ["latin"],
  variable: "--font-satoshi",
  display: "swap",
  weight: ["400", "500", "600", "700"],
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
