import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, body, h1, h2, mono, muted } from "@/components/home/ui";
import { REASON_LABEL, type ExcludeReason } from "@/lib/founding";
import { clientSafeCount, foundingReady, getClientByToken, listLeads, listVisits } from "@/lib/foundingStore";

/** A client's private count page: noindex, never in the sitemap, and robots.txt disallows /count/. */
export const metadata: Metadata = { title: "Your booked quote visit count | GrowVera", robots: { index: false, follow: false, nocache: true } };
export const dynamic = "force-dynamic";

const dmy = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Sydney", day: "numeric", month: "short", year: "numeric" }) : "");

export default async function CountPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!foundingReady()) notFound();
  const client = await getClientByToken(token);
  if (!client) notFound();
  const [visits, leads] = await Promise.all([listVisits(client.id), listLeads(client.id)]);
  const { business, summary, list, funnel } = clientSafeCount(client, visits.map((v) => v.fields), new Date(), leads.map((l) => l.fields));
  const fastShare = funnel.answeredFastPct === null ? "n/a" : `${funnel.answeredFastPct}% (${funnel.answeredFast} of ${funnel.leads})`;
  const numbers: [string, string][] = [
    ["Leads", String(funnel.leads)],
    ["Answered in 5 min or less", fastShare],
    ["Booked", String(funnel.booked)],
    ["Showed", String(funnel.showed)],
  ];
  // Not-counted items: the reason only. No reference, no suburb, no dates beyond the counts.
  const reasons = Object.entries(summary.excludedByReason) as [ExcludeReason, number][];
  const cell = { padding: "0.6rem 0.75rem", borderBottom: "1px solid var(--color-border, #e5e5e5)", textAlign: "left" as const };

  return (
    <Section labelledBy="count-title" width="narrow">
      <h1 id="count-title" style={h1}>{business || "Your count"}</h1>
      <p style={muted}>
        {summary.windowStart ? `Window: ${dmy(summary.windowStart)} to ${dmy(new Date(new Date(summary.windowEnd).getTime() - 1).toISOString())}${summary.closed ? " (finished)" : ""}.` : "The window starts when your first ad goes live."}
      </p>
      <p style={{ ...body, margin: "var(--space-3) 0" }}>
        <strong style={{ fontSize: "var(--step-5, 2rem)" }}>{summary.counted} of {summary.target}</strong> booked quote visits counted.
      </p>

      <h2 style={h2}>From lead to visit</h2>
      <dl style={{ ...body, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: "var(--space-3)", margin: 0 }}>
        {numbers.map(([label, value]) => (
          <div key={label}>
            <dt style={muted}>{label}</dt>
            <dd style={{ margin: 0, fontSize: "var(--step-3, 1.5rem)", fontWeight: 600 }}>{value}</dd>
          </div>
        ))}
      </dl>

      <h2 style={{ ...h2, marginTop: "var(--space-5)" }}>Counted bookings</h2>
      {list.length ? (
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "var(--step-2)" }}>
            <thead>
              <tr>
                <th style={cell} scope="col">Date booked</th>
                <th style={cell} scope="col">Booking reference</th>
                <th style={cell} scope="col">Suburb</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.ref}>
                  <td style={cell}>{r.date}</td>
                  <td style={{ ...cell, fontFamily: mono }}>{r.ref}</td>
                  <td style={cell}>{r.suburb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={body}>No bookings counted yet.</p>
      )}

      {(reasons.length > 0 || summary.cancelled > 0) && (
        <>
          <h2 style={{ ...h2, marginTop: "var(--space-5)" }}>Not counted</h2>
          <ul style={{ ...body, listStyle: "disc", paddingLeft: "1.2rem" }}>
            {reasons.map(([r, n]) => (
              <li key={r}>{n} x {REASON_LABEL[r]}</li>
            ))}
            {summary.cancelled > 0 && <li>{summary.cancelled} x {REASON_LABEL.homeowner_cancelled}</li>}
          </ul>
        </>
      )}

      <p style={{ ...muted, marginTop: "var(--space-5)" }}>This list counts bookings. It is not a promise of jobs.</p>
    </Section>
  );
}
