import type { Metadata } from "next";
import { SITE } from "@/lib/site";

/**
 * Landing page for the free-check form when it is sent without JavaScript
 * (/api/lead answers a plain form post with a 303 here). With JavaScript the
 * form shows its own success state and never comes here.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free check request",
  robots: { index: false, follow: false },
};

const card: React.CSSProperties = {
  maxWidth: "36rem",
  width: "100%",
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1.5rem",
  padding: "clamp(2rem, 5vw, 3.5rem)",
};
const heading: React.CSSProperties = {
  fontFamily: "var(--font-cabinet), Outfit, sans-serif",
  fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
  fontWeight: 900,
  color: "var(--color-text)",
  letterSpacing: "-0.03em",
  marginBottom: "0.75rem",
};
const para: React.CSSProperties = { fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: "1rem" };
const mail = <a href={`mailto:${SITE.email}`} style={{ color: "var(--color-accent)" }}>{SITE.email}</a>;
const back = <a href="/audit#check" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Back to the form</a>;

export default async function ReceivedPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const s = (await searchParams).s;
  const state = s === "ok" || s === "recent" || s === "invalid" ? s : "error";
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: "6rem 1.5rem" }}>
      <div style={card}>
        {state === "ok" && (
          <>
            <h1 style={heading}>Request received.</h1>
            <p style={para}>If the check is completed, the result is sent to the email address you gave. This page only means the form was accepted. It is not a finished check, and no turnaround is promised.</p>
            <p style={para}>Want to go through it together? Book a call with {SITE.founderFirstName} about your check and what done-for-you work could look like for your business.</p>
            <p style={{ marginBottom: "1.25rem" }}>
              <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, padding: "0.9rem 1.6rem", borderRadius: 999, textDecoration: "none" }}>
                Book a call with {SITE.founderFirstName}
              </a>
            </p>
          </>
        )}
        {state === "recent" && (
          <>
            <h1 style={heading}>We already have your request.</h1>
            <p style={para}>We already have a recent request for this email address, so we have not started another. If you need help with it, email {mail}.</p>
            <p style={para}>You can still book a call with {SITE.founderFirstName} to go through the check and what done-for-you work could look like for your business.</p>
            <p style={{ marginBottom: "1.25rem" }}>
              <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, padding: "0.9rem 1.6rem", borderRadius: 999, textDecoration: "none" }}>
                Book a call with {SITE.founderFirstName}
              </a>
            </p>
          </>
        )}
        {state === "invalid" && (
          <>
            <h1 style={heading}>Some details need another look.</h1>
            <p style={para}>A required answer was missing or not valid, so nothing was sent. Please go back, check the form (business name, trade, suburb, email, the quick questions and the result box) and send it again.</p>
            <p style={para}>{back}</p>
          </>
        )}
        {state === "error" && (
          <>
            <h1 style={heading}>We couldn&apos;t store your request.</h1>
            <p style={para}>Please try again in a little while, or email {mail} with your business name, trade and suburb.</p>
            <p style={para}>{back}</p>
          </>
        )}
      </div>
    </div>
  );
}
