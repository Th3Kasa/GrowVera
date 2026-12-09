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
 * Dark footer, three columns: brand, navigate, industries and legal.
 * The bottom bar is the trading name and ABN only (no street address, no phone, no GST wording).
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const navigate: FooterLink[] = [
    { label: "How it works", href: "/how-we-check" },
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
  ];
  const heading = { color: "#fff" } as const;
  return (
    <footer className="relative" style={{ background: "var(--ink-900)", color: "#fff", marginTop: 0 }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          <div>
            <a href="/" className="inline-block mb-3" aria-label="GrowVera home"><Logo size="lg" /></a>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>
              Helping Australian Solar & Battery and HVAC installers turn more enquiries into booked jobs.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold mb-4" style={heading}>Navigate</h2>
            <LinkList links={navigate} />
          </div>
          <div>
            <h2 className="text-sm font-semibold mb-4" style={heading}>Industries</h2>
            <LinkList links={industries} />
            <h2 className="text-sm font-semibold mt-8 mb-4" style={heading}>Legal</h2>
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
