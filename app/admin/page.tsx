import type { Metadata } from "next";
import { getSummary } from "@/lib/dashboard";
import { listRecords, isConfigured, AIRTABLE } from "@/lib/airtable";
import { formatAud } from "@/lib/tiers";
import AdminControls from "./AdminControls";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";

export const metadata: Metadata = { title: "Dashboard — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const STAGE_ORDER = ["found", "ready", "pitched", "replied", "booked", "won", "lost", "lapsed", "suppressed"];
const STAGE_LABEL: Record<string, string> = {
  found: "Found", gathered: "Researched", built: "Demo built", reviewing: "In review", ready: "Ready",
  pitched: "Contacted", replied: "Replied", booked: "Booked", won: "Won", lost: "Lost",
  lapsed: "Lapsed", suppressed: "Suppressed", new: "New (inbound)", unknown: "Other",
};

function pct(n: number): string {
  return `${(n * 100).toFixed(0)}%`;
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.25rem" }}>
      <p style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-faint)", marginBottom: "0.5rem" }}>{label}</p>
      <p style={{ fontFamily: "var(--font-cabinet)", fontSize: "1.9rem", fontWeight: 900, color: "var(--color-text)", lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: "0.78rem", color: "var(--color-accent-muted)", marginTop: "0.4rem" }}>{sub}</p>}
    </div>
  );
}

interface RecentLead { name: string; status: string; region?: string; demo?: boolean; created?: string }
interface ActionLead { id: string; name: string; phone: string; region?: string; offerUrl?: string; pitch?: string }

async function actionQueue(): Promise<ActionLead[]> {
  if (!isConfigured()) return [];
  const recs = await listRecords<Record<string, unknown>>(AIRTABLE.tables.leads(), {
    filterByFormula: `AND({Status} = 'ready', {Phone} != '', {Email} = '')`,
    maxRecords: 20,
    sort: [{ field: "Score", direction: "desc" }],
    fields: ["LeadId", "Business", "Name", "Phone", "Region", "OfferUrl", "Pitch"],
  });
  return recs.map((r) => {
    const f = r.fields;
    return {
      id: (typeof f.LeadId === "string" ? f.LeadId : r.id),
      name: (typeof f.Business === "string" && f.Business) || (typeof f.Name === "string" ? f.Name : "—"),
      phone: typeof f.Phone === "string" ? f.Phone : "",
      region: typeof f.Region === "string" ? f.Region : undefined,
      offerUrl: typeof f.OfferUrl === "string" ? f.OfferUrl : undefined,
      pitch: typeof f.Pitch === "string" ? f.Pitch : undefined,
    };
  });
}

async function recentLeads(): Promise<RecentLead[]> {
  if (!isConfigured()) return [];
  const recs = await listRecords<Record<string, unknown>>(AIRTABLE.tables.leads(), {
    maxRecords: 12,
    sort: [{ field: "UpdatedAt", direction: "desc" }],
  });
  return recs.map((r) => {
    const f = r.fields;
    return {
      name: (typeof f.Business === "string" && f.Business) || (typeof f.Name === "string" ? f.Name : "—"),
      status: typeof f.Status === "string" ? f.Status : "unknown",
      region: typeof f.Region === "string" ? f.Region : undefined,
      demo: typeof f.DemoUrl === "string" && !!f.DemoUrl,
      created: r.createdTime,
    };
  });
}

export default async function AdminDashboard() {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const [s, leads, queue] = await Promise.all([getSummary(), recentLeads(), actionQueue()]);

  const rank = (st: string) => {
    const i = STAGE_ORDER.indexOf(st);
    return i === -1 ? STAGE_ORDER.length : i;
  };
  const stages = Object.keys(s.leadsByStage).sort((a, b) => rank(a) - rank(b));

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-cabinet)", fontSize: "clamp(1.8rem,4vw,2.6rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em" }}>Business summary</h1>
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.4rem" }}>Your agency at a glance — revenue, pipeline, and the autonomous engine.</p>
          </div>
          <AdminControls initialEnabled={s.outreachEnabled} />
        </div>

        {/* Config warnings */}
        {(!s.configured.stripe || !s.configured.airtable) && (
          <div style={{ background: "var(--color-danger-soft)", border: "1px solid var(--color-danger-border-strong)", borderRadius: "0.85rem", padding: "0.85rem 1.1rem", marginBottom: "1.5rem", fontSize: "0.82rem", color: "var(--color-danger-light)" }}>
            {!s.configured.stripe && <div>Stripe not connected — revenue shows 0. Set STRIPE_SECRET_KEY.</div>}
            {!s.configured.airtable && <div>Airtable not connected — pipeline shows 0. Set AIRTABLE_API_KEY + AIRTABLE_BASE_ID.</div>}
          </div>
        )}

        {/* KPI cards */}
        <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))", marginBottom: "1.25rem" }}>
          <Card label="Monthly revenue (MRR)" value={formatAud(s.mrr)} sub={`${s.activeClients} active client${s.activeClients === 1 ? "" : "s"}`} />
          <Card label="Calls booked this week" value={String(s.bookedThisWeek)} sub="warm, price-aware leads" />
          <Card label="Total leads" value={String(s.totalLeads)} sub={`${s.demosBuilt} demo sites built`} />
          <Card label="Outreach sent" value={String(s.outreachSent)} sub={`${pct(s.replyRate)} reply · ${pct(s.bookingRate)} booked`} />
        </div>

        {/* Pipeline by stage */}
        <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.25rem", marginBottom: "1.25rem" }}>
          <p style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-faint)", marginBottom: "1rem" }}>Pipeline by stage</p>
          {stages.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--color-accent-muted)" }}>No leads yet. Run the pipeline to start filling this.</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              {stages.map((st) => (
                <div key={st} style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-hairline)", borderRadius: "0.75rem", padding: "0.75rem 1rem", minWidth: "7rem" }}>
                  <p style={{ fontFamily: "var(--font-cabinet)", fontSize: "1.4rem", fontWeight: 800, color: "var(--color-accent)" }}>{s.leadsByStage[st]}</p>
                  <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{STAGE_LABEL[st] ?? st}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action queue — phone-only leads ready for founder outreach */}
        {queue.length > 0 && (
          <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-accent-glow)", borderRadius: "1rem", padding: "1.25rem", marginBottom: "1.25rem" }}>
            <p style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-accent)", marginBottom: "0.4rem" }}>Action queue — your 10-min daily list</p>
            <p style={{ fontSize: "0.78rem", color: "var(--color-accent-muted)", marginBottom: "1rem" }}>These leads have no email — send them a quick DM or call using the pitch below.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {queue.map((l) => (
                <div key={l.id} style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-hairline)", borderRadius: "0.75rem", padding: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.6rem" }}>
                    <div>
                      <span style={{ fontSize: "0.92rem", color: "var(--color-text)", fontWeight: 700 }}>{l.name}</span>
                      {l.region && <span style={{ fontSize: "0.78rem", color: "var(--color-text-faint)", marginLeft: "0.5rem" }}>{l.region}</span>}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <a href={`tel:${l.phone}`} style={{ fontSize: "0.78rem", color: "var(--color-accent)", background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-glow)", padding: "0.25rem 0.65rem", borderRadius: "999px", textDecoration: "none", fontWeight: 600 }}>{l.phone}</a>
                      {l.offerUrl && <a href={l.offerUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", background: "var(--color-fill-subtle)", padding: "0.25rem 0.65rem", borderRadius: "999px", textDecoration: "none" }}>View offer page →</a>}
                    </div>
                  </div>
                  {l.pitch && (
                    <details style={{ marginTop: "0.4rem" }}>
                      <summary style={{ fontSize: "0.78rem", color: "var(--color-text-faint)", cursor: "pointer", userSelect: "none" }}>Show pitch</summary>
                      <pre style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", whiteSpace: "pre-wrap", wordBreak: "break-word", marginTop: "0.5rem", background: "var(--color-bg-card)", padding: "0.75rem", borderRadius: "0.5rem", lineHeight: 1.5 }}>{l.pitch}</pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent leads */}
        <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.25rem" }}>
          <p style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-faint)", marginBottom: "1rem" }}>Recent leads</p>
          {leads.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--color-accent-muted)" }}>No leads yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {leads.map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.55rem 0.75rem", borderRadius: "0.6rem", background: "var(--color-bg-section)" }}>
                  <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: "0.88rem", color: "var(--color-text)", fontWeight: 600 }}>{l.name}</span>
                    {l.region && <span style={{ fontSize: "0.78rem", color: "var(--color-text-faint)", marginLeft: "0.5rem" }}>{l.region}</span>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
                    {l.demo && <span style={{ fontSize: "0.7rem", color: "var(--color-accent)" }}>demo ✓</span>}
                    <span style={{ fontSize: "0.74rem", color: "var(--color-text-muted)", textTransform: "capitalize", background: "var(--color-fill-subtle)", padding: "0.2rem 0.55rem", borderRadius: "999px" }}>{STAGE_LABEL[l.status.toLowerCase()] ?? l.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
