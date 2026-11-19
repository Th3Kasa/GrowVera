import type { Metadata } from "next";
import LegalIdentity from "@/components/LegalIdentity";
import { SITE } from "@/lib/site";
import { maskEmail, verifyUnsubscribeToken } from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
  // The link carries a token: never pass it on to another site.
  referrer: "no-referrer",
};

const card: React.CSSProperties = {
  maxWidth: "34rem",
  width: "100%",
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1.5rem",
  padding: "clamp(2rem, 5vw, 3.5rem)",
};
const heading: React.CSSProperties = {
  fontFamily: "var(--font-display), system-ui, sans-serif",
  fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
  fontWeight: 900,
  color: "var(--color-text)",
  letterSpacing: "-0.03em",
  marginBottom: "0.75rem",
};
const para: React.CSSProperties = { fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: "1rem" };
const mail = <a href={`mailto:${SITE.email}`} style={{ color: "var(--color-accent)" }}>{SITE.email}</a>;

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: "6rem 1.5rem" }}>
      <div style={card}>
        <h1 style={heading}>{title}</h1>
        {children}
        <p style={{ ...para, fontSize: "0.8rem", marginBottom: 0 }}>
          {SITE.name} · {mail}
        </p>
        <LegalIdentity tone="light" />
      </div>
    </div>
  );
}

function OtherWays() {
  return (
    <p style={para}>
      You can also reply STOP to any email from us, or write to {mail} with the address you want removed. We&apos;ll remove you within 2 business days.
    </p>
  );
}

/**
 * Confirmation page for the signed link in marketing email (lib/unsubscribe.ts).
 * Showing it changes nothing: only the button (a POST) unsubscribes, so a link
 * scanner opening the page cannot unsubscribe anyone. No tracking.
 */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string; status?: string }> }) {
  const { t, status } = await searchParams;

  if (status === "done") {
    return (
      <Shell title="You're unsubscribed.">
        <p style={para}>Your address is on our do-not-contact list, so {SITE.name} will not send it marketing email. If you asked us for a free check, we still send that result, because you requested it.</p>
        <p style={para}>If marketing email from us reaches you after this, reply STOP or write to {mail}.</p>
      </Shell>
    );
  }

  const check = t ? verifyUnsubscribeToken(t) : null;

  if (check?.ok) {
    return (
      <Shell title="Unsubscribe from marketing email">
        <p style={para}>
          Press the button to stop marketing email from {SITE.name} to <strong style={{ color: "var(--color-text)" }}>{maskEmail(check.email)}</strong>. It does not stop the result of a free check you asked for.
        </p>
        <form method="post" action="/api/unsubscribe" style={{ marginBottom: "1.5rem" }}>
          <input type="hidden" name="t" value={t} />
          <button
            type="submit"
            style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", padding: "0.75rem 1.5rem", borderRadius: 999, fontSize: "0.9rem", fontWeight: 700, border: "none", cursor: "pointer" }}
          >
            Unsubscribe
          </button>
        </form>
        <OtherWays />
      </Shell>
    );
  }

  const unavailable = check && !check.ok && check.reason === "not_configured";
  return (
    <Shell title={unavailable ? "Unsubscribe links are not working right now" : "This unsubscribe link is not valid"}>
      <p style={para}>{unavailable ? "We can't check the link at the moment." : "It may have been cut short when it was copied, or changed."}</p>
      <OtherWays />
    </Shell>
  );
}
