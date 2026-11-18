import Logo from "./Logo";
import LegalIdentity from "./LegalIdentity";
import { SocialLinks } from "@/components/proof/slots";
import { SITE } from "@/lib/site";
import { formatAud, getOffer } from "@/lib/tiers";

export default function Footer({ paidAudit = false }: { paidAudit?: boolean }) {
  const year = new Date().getFullYear();
  const intro = "AI search visibility for Australian local service businesses. The form stores a request about how AI assistants answer questions for a service and suburb. It does not ask an assistant, and it does not produce a result.";
  return (
    <footer className="relative" style={{ background: "#050506", color: "#fff", borderTop: "1px solid var(--color-on-dark-06)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-1">
            <a href="/" className="inline-block mb-3" aria-label="GrowVera home"><Logo size="lg" /></a>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>{intro}</p>
            <div className="mt-6"><a href="mailto:help@growvera.com.au" className="footer-link text-sm font-medium transition-colors">help@growvera.com.au</a></div>
            <SocialLinks />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-5" style={{ color: "var(--color-on-dark-text-muted)" }}>Navigate</p>
            <ul className="space-y-3">
              {[{ label: "Free check", href: "/#check" }, { label: "Pricing", href: "/pricing" }, { label: "How we check", href: "/how-we-check" }, { label: "How it works", href: "/#how-it-works" }, { label: "FAQ", href: "/#faq" }, { label: "Book a call with Basem", href: "https://cal.com/growvera/book-audit" }, ...(paidAudit ? [{ label: `Full Audit · ${formatAud(getOffer("audit")!.price)}`, href: "/#full-audit" }] : [])].map((link) => (
                <li key={link.label}><a href={link.href} className="footer-link text-sm transition-colors duration-200" {...(link.href.startsWith("http") ? { rel: "noopener noreferrer" } : {})}>{link.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-5" style={{ color: "var(--color-on-dark-text-muted)" }}>Legal</p>
            <ul className="space-y-3">
              {[{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms of Service", href: "/terms" }, { label: "Disclaimer", href: "/disclaimer" }].map((link) => (
                <li key={link.label}><a href={link.href} className="footer-link text-sm transition-colors duration-200">{link.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="py-6 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-3" style={{ borderColor: "var(--color-on-dark-06)" }}>
          <div>
            <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)" }}>&copy; {year} GrowVera &middot; <a href={`mailto:${SITE.email}`} className="footer-link">{SITE.email}</a></p>
            <LegalIdentity />
            <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)", marginTop: "0.35rem" }}>GrowVera is independent and not affiliated with any AI assistant provider.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
