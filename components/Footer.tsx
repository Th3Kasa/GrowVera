import { freeCheckLive } from "@/lib/freeCheck";
import Logo from "./Logo";
import LegalIdentity from "./LegalIdentity";
import { SocialLinks } from "@/components/proof/slots";
import { SITE } from "@/lib/site";
import { formatAud, getOffer } from "@/lib/tiers";

interface FooterLink {
  label: string;
  href: string;
}

function Column({ title, links, children }: { title: string; links?: FooterLink[]; children?: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold mb-4" style={{ color: "#fff" }}>{title}</h2>
      {links ? (
        <ul className="space-y-3">
          {links.map((link) => {
            const external = link.href.startsWith("http");
            return (
              <li key={link.label}>
                <a href={link.href} className="footer-link text-sm transition-colors duration-200" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {link.label}
                  {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
      {children}
    </div>
  );
}

/**
 * Dark footer. Columns: Navigate · Industries · Legal · Contact, then the legal row.
 * Industries: the index and one featured page per group (spec:
 * growvera-kit/docs/seo/industry-keywords.md). The Locations column comes with
 * the city pages it would link to.
 * No street address, no phone number and no refund wording (it renders on /pricing and /audit).
 */
export default function Footer({ paidAudit = false }: { paidAudit?: boolean }) {
  const year = new Date().getFullYear();
  const intro = freeCheckLive()
    ? "A free Scorecard for Australian solar, battery and air-conditioning installers. We check your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, AI assistant answers, then email you a link to the Scorecard."
    : "A free Scorecard for Australian solar, battery and air-conditioning installers. The form stores a request. It does not run a Scorecard, and it does not produce a result.";
  const navigate: FooterLink[] = [
    { label: "Not sure yet? Request the free check", href: "/#check" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "How we check", href: "/how-we-check" },
    { label: "SEO vs AI search", href: "/seo-vs-ai-search" },
    { label: "FAQ", href: "/#faq" },
    { label: `Talk to ${SITE.founderFirstName}`, href: SITE.bookPath },
    ...(paidAudit ? [{ label: `Full Audit · ${formatAud(getOffer("audit")!.price)}`, href: "/#full-audit" }] : []),
  ];
  const industries: FooterLink[] = [
    { label: "All industries", href: "/ai-visibility/industries" },
    { label: "Plumbers", href: "/ai-visibility/for/plumbers" },
    { label: "Accountants", href: "/ai-visibility/for/accountants" },
    { label: "Dentists", href: "/ai-visibility/for/dentists" },
  ];
  const legal: FooterLink[] = [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Disclaimer", href: "/disclaimer" },
  ];
  return (
    <footer className="relative" style={{ background: "var(--ink-900)", color: "#fff" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-10">
          <div>
            <a href="/" className="inline-block mb-3" aria-label="GrowVera home"><Logo size="lg" /></a>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>{intro}</p>
            <SocialLinks />
          </div>
          <Column title="Navigate" links={navigate} />
          <Column title="Industries" links={industries} />
          <Column title="Legal" links={legal} />
          <Column title="Contact">
            <ul className="space-y-3">
              <li><a href={`mailto:${SITE.email}`} className="footer-link text-sm font-medium">{SITE.email}</a></li>
              <li className="text-sm" style={{ color: "var(--color-on-dark-text-muted)" }}>Australia · online only</li>
            </ul>
          </Column>
        </div>
        <div className="py-6 border-t" style={{ borderColor: "var(--color-on-dark-06)" }}>
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>&copy; {year} GrowVera &middot; <a href={`mailto:${SITE.email}`} className="footer-link">{SITE.email}</a></p>
          <LegalIdentity />
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)", marginTop: "0.35rem" }}>GrowVera is independent and not affiliated with any AI assistant provider.</p>
        </div>
      </div>
    </footer>
  );
}
