import { LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import Logo from "./Logo";
import { SITE } from "@/lib/site";
import { PROOF } from "@/content/proof";
import { CTA_HREF, CTA_LABEL, SERVICE_LINKS, WHO_LINKS, type NavLink } from "@/lib/navigation";
import { SERVICES_HUB } from "@/lib/services";
import { PAY_INVOICE, payInvoiceEnabled } from "@/lib/payInvoice";

const CONTACT: readonly NavLink[] = [
  { label: SITE.phone, href: SITE.phoneHref },
  { label: SITE.email, href: `mailto:${SITE.email}` },
];

const COMPANY: readonly NavLink[] = [
  { label: "About", href: "/about" },
  { label: CTA_LABEL, href: CTA_HREF },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
];

const SERVICES: readonly NavLink[] = [...SERVICE_LINKS, { label: "All services", href: SERVICES_HUB.path }];

const CUSTOMERS: readonly NavLink[] = [
  ...(payInvoiceEnabled() ? [{ label: "Pay Invoice", href: PAY_INVOICE.hub }] : []),
  { label: "Support", href: `mailto:${SITE.email}?subject=Support` },
];

/** How it works and SEO vs AI search are linked here because the header no longer carries them. */
const RESOURCES: readonly NavLink[] = [
  { label: "How it works", href: "/how-we-check" },
  { label: "SEO vs AI search", href: "/seo-vs-ai-search" },
  { label: "Calculator", href: "/#calculator" },
  { label: "FAQ", href: "/#faq" },
  { label: "Blogs", href: "/blog" },
];

function LinkGroup({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div>
      <p className="font-bold mb-4" style={{ color: "#fff" }}>{title}</p>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} className="footer-link footer-link--plain text-sm">{link.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Dark footer (owner request, 19 Dec 2026): a top rule, four link columns, then the logo centred between two rules,
 * the social links and the bottom line. The bottom line is the trading name and ABN only (the one visible ABN outside
 * the legal pages): no street address, no phone, no GST wording. Only real profiles and pages are linked.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const linkedIn = PROOF.socialLinks.find((link) => link.label === "LinkedIn");
  const rule = { borderColor: "rgba(255,255,255,0.2)" } as const;
  return (
    <footer className="relative" style={{ background: "var(--ink-900)", color: "#fff", marginTop: 0 }}>
      <div className="gv-container pt-12 pb-10">
        <div className="border-t pt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10" style={rule}>
          <LinkGroup title="Contact" links={CONTACT} />
          <LinkGroup title="Company" links={COMPANY} />
          <div className="space-y-10">
            <LinkGroup title="Services" links={SERVICES} />
            <LinkGroup title="Customers" links={CUSTOMERS} />
          </div>
          <div className="space-y-10">
            <LinkGroup title="Who We Service" links={WHO_LINKS} />
            <LinkGroup title="Resources" links={RESOURCES} />
          </div>
        </div>

        <div className="mt-14 flex items-center gap-6 sm:gap-10">
          <span aria-hidden="true" className="flex-1 border-t" style={rule} />
          <a href="/" className="inline-block" aria-label="GrowVera home"><Logo size="lg" /></a>
          <span aria-hidden="true" className="flex-1 border-t" style={rule} />
        </div>

        <div className="mt-6 flex flex-col items-center gap-5 text-center">
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: "var(--color-on-dark-text-muted)" }}>
            Helping Australian Solar & Battery and HVAC installers turn more enquiries into booked jobs.
          </p>
          {linkedIn ? (
            <a href={linkedIn.href} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.founderFirstName} on LinkedIn (opens in a new tab)`} className="footer-link footer-link--plain inline-flex items-center justify-center" style={{ width: 44, height: 44 }}>
              <LinkedinLogo size={26} weight="fill" aria-hidden="true" />
            </a>
          ) : null}
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>{`© ${year} GrowVera · ABN ${SITE.abn}`}</p>
        </div>
      </div>
    </footer>
  );
}
