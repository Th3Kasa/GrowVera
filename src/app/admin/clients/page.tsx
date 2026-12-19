import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { h1 } from "@/components/home/ui";
import { CLIENT_STATUSES, TRADES, crmReady, loadBoard, type ClientStatus } from "@/lib/clientCrm";
import { sydneyDate } from "@/lib/founding";
import { portalReady } from "@/lib/portalAuth";
import { inviteSendingOn } from "@/lib/portalInvite";
import { createClientAction, inviteAction } from "./actions";
import { Notice, Stat, Unavailable, aud, eyebrow, field, grid, label, muted, panel, primary } from "./ui";

export const metadata: Metadata = { title: "Clients — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const day = (iso?: string) => (iso ? sydneyDate(iso) : "–");
const cell = { padding: "0.5rem 0.6rem", textAlign: "left" as const, verticalAlign: "top" as const, borderBottom: "1px solid var(--color-hairline)" };

export default async function ClientsPage(props: { searchParams: Promise<{ status?: string; ok?: string; error?: string }> }) {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const sp = await props.searchParams;
  const filter = (CLIENT_STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as ClientStatus) : null;

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 style={h1}>Clients</h1>
        <p style={{ ...muted, margin: "0.4rem 0 1.5rem" }}>
          Installer businesses GrowVera sells to or delivers for, and the delivery stages of each service. Business details only: no homeowner names, emails or phones.
        </p>
        {sp.error && <Notice tone="error">{sp.error}</Notice>}
        {sp.ok && <Notice tone="ok">Done: {sp.ok}.</Notice>}
        {crmReady() ? <Body filter={filter} /> : <Unavailable />}
      </div>
    </div>
  );
}

async function Body({ filter }: { filter: ClientStatus | null }) {
  const board = await loadBoard();
  const rows = board.clients.filter((c) => !filter || c.rec.fields.Status === filter);
  return (
    <>
      <div style={panel}>
        <p style={eyebrow}>Pipeline</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
          <Stat label="MRR (active + retained)" value={aud(board.mrr)} />
          <Stat label="Overdue stages" value={board.overdue.length} tone={board.overdue.length ? "warn" : undefined} />
          {CLIENT_STATUSES.map((s) => (
            <Link key={s} href={filter === s ? "/admin/clients" : `/admin/clients?status=${s}`} style={{ textDecoration: "none" }}>
              <Stat label={`${s}${filter === s ? " (filtered)" : ""}`} value={board.counts[s]} />
            </Link>
          ))}
        </div>
      </div>

      <div style={{ ...panel, overflowX: "auto" }}>
        <p style={eyebrow}>{filter ? `Clients: ${filter}` : "All clients"}</p>
        {rows.length === 0 ? (
          <p style={muted}>No clients{filter ? " with this status" : " yet"}.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem", color: "var(--color-text)" }}>
            <thead>
              <tr style={{ color: "var(--color-text-faint)", fontSize: "0.74rem", textTransform: "uppercase" }}>
                {["Business", "Status", "Active services", "Next action", "Overdue", "Monthly"].map((h) => (
                  <th key={h} style={cell}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ rec, activeServices, overdueCount }) => (
                <tr key={rec.id}>
                  <td style={cell}>
                    <Link href={`/admin/clients/${rec.fields.ClientId}`} style={{ color: "var(--color-accent)", fontWeight: 700 }}>
                      {rec.fields.Business}
                    </Link>
                    <div style={{ ...muted, fontSize: "0.74rem" }}>
                      {rec.fields.ClientId} · {rec.fields.Trade}
                    </div>
                  </td>
                  <td style={cell}>{rec.fields.Status}</td>
                  <td style={cell}>{activeServices.length ? activeServices.filter((s) => s !== "Sale").join(", ") || "Sale" : "–"}</td>
                  <td style={cell}>
                    {rec.fields.NextAction || "–"}
                    {rec.fields.NextActionAt && <div style={{ ...muted, fontSize: "0.74rem" }}>{day(rec.fields.NextActionAt)}</div>}
                  </td>
                  <td style={{ ...cell, color: overdueCount ? "var(--color-danger)" : undefined, fontWeight: overdueCount ? 700 : 400 }}>{overdueCount}</td>
                  <td style={cell}>{rec.fields.MonthlyValue ? aud(rec.fields.MonthlyValue) : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {board.overdue.length > 0 && (
        <div style={panel}>
          <p style={eyebrow}>Overdue stages (oldest first)</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.84rem" }}>
            {board.overdue.map((o) => (
              <div key={`${o.engagementId}-${o.stage}`}>
                <Link href={`/admin/clients/${o.code}`} style={{ color: "var(--color-accent)", fontWeight: 700 }}>
                  {o.business}
                </Link>{" "}
                · {o.serviceLabel} · {o.stage} {o.stageName} · due {day(o.dueAt)} ({o.daysOverdue}d over)
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={panel}>
        <p style={eyebrow}>Invite to the client portal</p>
        {portalReady() && !inviteSendingOn() ? (
          <p style={muted}>
            Invitation emails are switched off: <code>PORTAL_INVITE_SEND</code> is not <code>on</code>. Until the owner switches it on, Invite and Reissue are refused and change nothing, so no client gets a login they were not told about.
          </p>
        ) : portalReady() ? (
          <form action={inviteAction} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "flex-end" }}>
            <div style={{ flex: 1, minWidth: "16rem" }}>
              <label style={label}>Client&apos;s business email *</label>
              <input name="email" type="email" required maxLength={200} autoComplete="off" style={field} />
            </div>
            <button type="submit" style={primary}>
              Invite to portal
            </button>
            <p style={{ ...muted, fontSize: "0.78rem", width: "100%", margin: 0 }}>
              Uses the client with this business email, or creates one. Makes their login (a temporary password that works once and expires after 72 hours) and emails it with the PDF guide. The temporary password is never shown here. A client who already has a login: open them and use Reissue.
            </p>
          </form>
        ) : (
          <p style={muted}>
            The client portal is not switched on here: it needs <code>CRM_BACKEND=d1</code>, the 0018 migration and a <code>PORTAL_SECRET</code> of 32 or more characters (set by the owner).
          </p>
        )}
      </div>

      <details style={panel}>
        <summary style={{ ...eyebrow, cursor: "pointer", marginBottom: 0 }}>Add a client</summary>
        <form action={createClientAction} style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          <div style={grid}>
            <div>
              <label style={label}>Business *</label>
              <input name="business" required style={field} />
            </div>
            <div>
              <label style={label}>Trade *</label>
              <select name="trade" style={field} defaultValue="solar">
                {TRADES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={label}>Contact name</label>
              <input name="contactName" style={field} />
            </div>
            <div>
              <label style={label}>Business email</label>
              <input name="contactEmail" type="email" style={field} />
            </div>
            <div>
              <label style={label}>Business phone</label>
              <input name="contactPhone" style={field} />
            </div>
            <div>
              <label style={label}>ABN (11 digits)</label>
              <input name="abn" style={field} />
            </div>
            <div>
              <label style={label}>Website</label>
              <input name="website" placeholder="https://" style={field} />
            </div>
            <div>
              <label style={label}>Source</label>
              <input name="source" placeholder="outbound email, referral" style={field} />
            </div>
            <div>
              <label style={label}>Service areas</label>
              <input name="areas" style={field} />
            </div>
            <div>
              <label style={label}>Next action</label>
              <input name="nextAction" style={field} />
            </div>
            <div>
              <label style={label}>Next action date</label>
              <input name="nextActionAt" type="date" style={field} />
            </div>
          </div>
          <div>
            <label style={label}>Notes (no homeowner details)</label>
            <textarea name="notes" rows={3} style={field} />
          </div>
          <div>
            <button type="submit" style={primary}>
              Create client
            </button>
          </div>
        </form>
      </details>
    </>
  );
}
