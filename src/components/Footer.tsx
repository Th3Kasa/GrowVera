import Logo from "./Logo";
import { SITE } from "@/lib/site";
import { CTA_HREF, CTA_LABEL, SERVICE_LINKS, WHO_LINKS, type NavLink } from "@/lib/navigation";

function LinkList({ links }: { links: readonly NavLink[] }) {
  return (
    <ul className="space-y-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} className="footer-link text-sm inline-flex items-center" style={{ minHeight: "2.75rem" }}>{link.label}</a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Dark footer: brand row, then five columns (Services, Who We Help, Company, Resources, Legal)
 * that stack on a phone. Services and Who We Help come from src/lib/navigation.ts, the same
 * data as the header menus. No link repeats within a column.
 * The bottom row is the trading name, ABN and copyright (no street address, no GST wording).
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const company: NavLink[] = [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: CTA_LABEL, href: CTA_HREF },
    { label: SITE.phone, href: SITE.phoneHref },
    { label: SITE.email, href: `mailto:${SITE.email}` },
  ];
  const resources: NavLink[] = [
    { label: "Blog", href: "/blog" },
    { label: "Calculator", href: "/#calculator" },
    { label: "FAQ", href: "/#faq" },
    { label: "How we check", href: "/how-we-check" },
    { label: "Free Scorecard", href: "/audit" },
    { label: "Packages", href: "/packages" },
    { label: "SEO vs AI search", href: "/seo-vs-ai-search" },
  ];
  const legal: NavLink[] = [
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Disclaimer", href: "/disclaimer" },
  ];
  const columns: { title: string; links: readonly NavLink[] }[] = [
    { title: "Services", links: SERVICE_LINKS },
    { title: "Who We Help", links: WHO_LINKS },
    { title: "Company", links: company },
    { title: "Resources", links: resources },
    { title: "Legal", links: legal },
  ];
  return (
    <footer className="relative" style={{ background: "var(--ink-900)", color: "#fff", marginTop: 0 }}>
      <div className="gv-container">
        <div className="pt-16 pb-2">
          <a href="/" className="inline-block mb-4" aria-label="GrowVera home"><Logo size="lg" /></a>
          <p className="text-sm leading-relaxed max-w-md" style={{ color: "var(--color-on-dark-text-muted)" }}>
            Helping Australian Solar & Battery and HVAC installers turn more enquiries into booked jobs.
          </p>
        </div>
        <div className="py-10 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-10">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-semibold mb-3" style={{ color: "#fff" }}>{col.title}</p>
              <LinkList links={col.links} />
            </nav>
          ))}
        </div>
        <div className="py-6 border-t" style={{ borderColor: "var(--color-on-dark-06)" }}>
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>{`© ${year} GrowVera · ABN ${SITE.abn}`}</p>
        </div>
      </div>
    </footer>
  );
}
