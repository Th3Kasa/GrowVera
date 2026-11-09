import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCTA from "@/components/MobileStickyCTA";
import { SITE, SITE_URL } from "@/lib/site";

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
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.title} | GrowVera`, template: "%s | GrowVera" },
  description: SITE.description,
  keywords: [
    "AI visibility check",
    "AEO Australia",
    "answer engine optimisation",
    "generative engine optimisation",
    "AI search visibility",
    "get recommended by ChatGPT",
    "ChatGPT recommend my business",
    "AI SEO for tradies",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: "/",
    siteName: SITE.name,
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

/** Who we are, for search engines and AI assistants (practise what we sell). */
const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE.name,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.svg`,
      email: SITE.email,
      taxID: `ABN ${SITE.abn}`,
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: SITE.name,
      url: SITE_URL,
      email: SITE.email,
      description: SITE.description,
      parentOrganization: { "@id": `${SITE_URL}/#org` },
      areaServed: { "@type": "Country", name: "Australia" },
      address: { "@type": "PostalAddress", addressLocality: "Sydney", addressRegion: "NSW", addressCountry: "AU" },
      serviceType: "Answer Engine Optimisation (AEO)",
      knowsAbout: ["Answer Engine Optimisation", "Generative Engine Optimisation", "AI search visibility", "Local SEO"],
      makesOffer: {
        "@type": "Offer",
        name: "Free AI Visibility Check",
        price: 0,
        priceCurrency: "AUD",
        url: `${SITE_URL}/audit`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={`${cabinet.variable} ${satoshi.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <MobileStickyCTA />
      </body>
    </html>
  );
}
