import Logo from "./Logo";
import { SITE } from "@/lib/site";
import { INDUSTRIES, industryPath } from "@/lib/landing/industries";

interface FooterLink {
  label: string;
  href: string;
}

function LinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul className="space-y-3">
      {links.map((link) => (
        <li key={link.href + link.label}>
          <a href={link.href} className="footer-link text-sm">{link.label}</a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Dark footer, four columns on desktop: brand and ABN, navigate, industries, legal and contact.
 * The bottom bar is the trading name and ABN only (no street address, no phone, no GST wording).
 * The legal and contact column lists the business phone and email.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const navigate: FooterLink[] = [
    { label: "How it works", href: "/how-we-check" },
    { label: "About", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Calculator", href: "/#calculator" },
    { label: "FAQ", href: "/#faq" },
    { label: `Talk to ${SITE.founderFirstName}`, href: SITE.bookPath },
    { label: "SEO vs AI search", href: "/seo-vs-ai-search" },
  ];
  const industries: FooterLink[] = INDUSTRIES.map((industry) => ({ label: industry.name, href: industryPath(industry.slug) }));
  const legal: FooterLink[] = [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Disclaimer", href: "/disclaimer" },
    { label: SITE.email, href: `mailto:${SITE.email}` },
    { label: SITE.phone, href: SITE.phoneHref },
  ];
  const heading = { color: "#fff" } as const;
  return (
    <footer className="relative" style={{ background: "var(--ink-900)", color: "#fff", marginTop: 0 }}>
      <div className="gv-container">
        <div className="py-16 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-2 lg:col-span-4">
            <a href="/" className="inline-block mb-4" aria-label="GrowVera home"><Logo size="lg" /></a>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>
              Helping Australian Solar & Battery and HVAC installers turn more enquiries into booked jobs.
            </p>
            <p className="text-sm mt-4" style={{ color: "var(--color-on-dark-text-muted)" }}>ABN {SITE.abn}</p>
          </div>
          <div className="lg:col-span-3 lg:col-start-5">
            <p className="text-sm font-semibold mb-4" style={heading}>Navigate</p>
            <LinkList links={navigate} />
          </div>
          <div className="lg:col-span-2">
            <p className="text-sm font-semibold mb-4" style={heading}>Industries</p>
            <LinkList links={industries} />
          </div>
          <div className="col-span-2 sm:col-span-1 lg:col-span-3 lg:col-start-10">
            <p className="text-sm font-semibold mb-4" style={heading}>Legal &amp; contact</p>
            <LinkList links={legal} />
          </div>
        </div>
        <div className="py-6 border-t" style={{ borderColor: "var(--color-on-dark-06)" }}>
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>{`© ${year} GrowVera · ABN ${SITE.abn}`}</p>
        </div>
      </div>
    </footer>
  );
}
