import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { h1 } from "@/components/home/ui";
import { ACTIVITY_TYPES, CLIENT_STATUSES, crmReady, loadClientDetail } from "@/lib/clientCrm";
import { SELLABLE_SERVICE_KEYS, SERVICES } from "@/lib/delivery/services";
import { sydneyDate } from "@/lib/founding";
import { findUserByClient, listCredentials, portalReady } from "@/lib/portalAuth";
import { inviteSendingOn, reissueAddressProblem } from "@/lib/portalInvite";
import { DISABLE_CONFIRM, RESET_CONFIRM, portalAccessWarning } from "@/lib/portalInviteAdmin";
import { addEngagementAction, disableLoginAction, noteAction, reissueAction, stageAction, startCycleAction, statusAction, updateFieldsAction } from "../actions";
import { Notice, Unavailable, aud, buttonBase, eyebrow, field, grid, label, muted, panel, primary } from "../ui";

export const metadata: Metadata = { title: "Client — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const day = (iso?: string) => (iso ? sydneyDate(iso) : "–");

export default async function ClientPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const { id } = await props.params;
  const sp = await props.searchParams;
  if (!crmReady()) return <Shell><Unavailable /></Shell>;
  const d = await loadClientDetail(decodeURIComponent(id));
  if (!d) notFound();
  const c = d.client.fields;
  const now = Date.now();
  const portalOn = portalReady();
  const login = portalOn ? await findUserByClient(d.client.id) : null;
  const passkeys = login ? (await listCredentials(login.id)).filter((p) => !!p.fields.PublicKey).length : 0;
  const accessWarning = login ? portalAccessWarning(c.Status, login.fields.Status) : null;
  const addressMismatch = login ? reissueAddressProblem(login.fields.Username, c.ContactEmail) !== null : false;

  return (
    <Shell>
      <p style={{ ...muted, marginBottom: "0.4rem" }}>
        <Link href="/admin/clients" style={{ color: "var(--color-accent)" }}>
          Clients
        </Link>{" "}
        / {c.ClientId}
      </p>
      <h1 style={h1}>{c.Business}</h1>
      <p style={{ ...muted, margin: "0.4rem 0 1.5rem" }}>
        {c.Trade} · status <strong>{c.Status}</strong> · {c.MonthlyValue ? `${aud(c.MonthlyValue)} a month` : "no monthly value"} · created {day(c.CreatedAt)}
      </p>
      {sp.error && <Notice tone="error">{sp.error}</Notice>}
      {sp.ok && <Notice tone="ok">Done: {sp.ok}.</Notice>}

      <div style={panel}>
        <p style={eyebrow}>Status</p>
        <form action={statusAction} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "flex-end" }}>
          <input type="hidden" name="code" value={c.ClientId} />
          <div>
            <label style={label}>New status</label>
            <select name="status" defaultValue={c.Status} style={field}>
              {CLIENT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: "14rem" }}>
            <label style={label}>Note (logged with the change)</label>
            <input name="note" style={field} />
          </div>
          <button type="submit" style={primary}>
            Change status
          </button>
        </form>
      </div>

      <div style={panel}>
        <p style={eyebrow}>Contact card (the client&apos;s own business details)</p>
        <form action={updateFieldsAction} style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          <input type="hidden" name="code" value={c.ClientId} />
          <div style={grid}>
            {(
              [
                ["contactName", "Contact name", c.ContactName],
                ["contactEmail", "Business email", c.ContactEmail],
                ["contactPhone", "Business phone", c.ContactPhone],
                ["abn", "ABN", c.ABN],
                ["website", "Website", c.Website],
                ["source", "Source", c.Source],
                ["owner", "Owner", c.Owner],
                ["areas", "Service areas", c.Areas],
                ["nextAction", "Next action", c.NextAction],
              ] as const
            ).map(([name, text, value]) => (
              <div key={name}>
                <label style={label}>{text}</label>
                <input name={name} defaultValue={value ?? ""} style={field} />
              </div>
            ))}
            <div>
              <label style={label}>Next action date</label>
              <input name="nextActionAt" type="date" defaultValue={c.NextActionAt ? sydneyDate(c.NextActionAt) : ""} style={field} />
            </div>
            <div>
              <label style={label}>Monthly value (A$)</label>
              <input name="monthlyValue" defaultValue={c.MonthlyValue ?? ""} style={field} />
            </div>
            <div>
              <label style={label}>Lifetime value (A$)</label>
              <input name="lifetimeValue" defaultValue={c.LifetimeValue ?? ""} style={field} />
            </div>
          </div>
          <div>
            <label style={label}>Notes (no homeowner details)</label>
            <textarea name="notes" rows={3} defaultValue={c.Notes ?? ""} style={field} />
          </div>
          <div>
            <button type="submit" style={primary}>
              Save contact card
            </button>
          </div>
        </form>
      </div>

      <div style={panel}>
        <p style={eyebrow}>Client portal login</p>
        {!portalOn ? (
          <p style={muted}>
            The client portal is not switched on here: it needs <code>CRM_BACKEND=d1</code>, the 0018 migration and a <code>PORTAL_SECRET</code> of 32 or more characters (set by the owner).
          </p>
        ) : !login ? (
          <p style={muted}>
            No portal login yet. Invite them from the{" "}
            <Link href="/admin/clients" style={{ color: "var(--color-accent)" }}>
              client list
            </Link>{" "}
            with their business email{c.ContactEmail ? ` (${c.ContactEmail})` : ""}.
          </p>
        ) : (
          <>
            {accessWarning ? <Notice tone="error">{accessWarning}</Notice> : null}
            {addressMismatch ? (
              <Notice tone="error">
                {`The portal login is ${login.fields.Username}, but the contact email is ${c.ContactEmail || "empty"}. Reissue only emails the login address, so it is refused until the two match.`}
              </Notice>
            ) : null}
            <p style={{ ...muted, lineHeight: 1.7, marginBottom: "0.9rem" }}>
              Username <strong>{login.fields.Username}</strong> · {login.fields.Status} · created {day(login.fields.CreatedAt)} · last sign-in {day(login.fields.LastLoginAt)}
              <br />
              {login.fields.MustChange === 1
                ? login.fields.TempUsedAt
                  ? "Temporary password used; password change not finished."
                  : login.fields.TempExpiresAt && new Date(login.fields.TempExpiresAt).getTime() <= now
                    ? `Temporary password expired ${day(login.fields.TempExpiresAt)}, unused: reissue to send a new one.`
                    : `Waiting for first sign-in; temporary password expires ${day(login.fields.TempExpiresAt)}.`
                : "Own password set."}{" "}
              Two-step sign-in {login.fields.TotpEnabled === 1 ? "on" : "not set up"} · {passkeys} passkey{passkeys === 1 ? "" : "s"}
            </p>
            {!inviteSendingOn() ? (
              <p style={muted}>
                Invitation emails are switched off: <code>PORTAL_INVITE_SEND</code> is not <code>on</code>. Reissue is refused and changes nothing until the owner switches it on.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <form action={reissueAction} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
                  <input type="hidden" name="code" value={c.ClientId} />
                  <button type="submit" style={buttonBase}>
                    Reissue login
                  </button>
                  <span style={{ ...muted, fontSize: "0.78rem" }}>Emails a new temporary password (72 hours, works once) with the PDF guide and signs them out. Their two-step sign-in and passkeys stay.</span>
                </form>
                <form action={reissueAction} style={{ padding: "0.8rem 0.9rem", borderRadius: "0.6rem", border: "1px solid var(--color-danger-border-strong)", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                  <input type="hidden" name="code" value={c.ClientId} />
                  <input type="hidden" name="reset" value="1" />
                  <label style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.82rem", color: "var(--color-text)" }}>
                    <input type="checkbox" name="confirm" value={RESET_CONFIRM} required style={{ marginTop: "0.2rem" }} />
                    I have checked with the client (for example a lost phone). This clears their authenticator app, recovery codes and passkeys, signs them out and emails a new temporary password. They set up two-step sign-in again.
                  </label>
                  <div>
                    <button type="submit" style={{ ...buttonBase, color: "var(--color-danger)", borderColor: "var(--color-danger-border-strong)" }}>
                      Reissue and reset two-step sign-in and passkeys
                    </button>
                  </div>
                </form>
              </div>
            )}
            <form action={disableLoginAction} style={{ marginTop: "0.9rem", padding: "0.8rem 0.9rem", borderRadius: "0.6rem", border: "1px solid var(--color-danger-border-strong)", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <input type="hidden" name="code" value={c.ClientId} />
              <label style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.82rem", color: "var(--color-text)" }}>
                <input type="checkbox" name="confirm" value={DISABLE_CONFIRM} required style={{ marginTop: "0.2rem" }} />
                {login.fields.Status === "active"
                  ? "Switch off this login. The client can no longer sign in and any open session ends. Nothing is emailed. Reissue switches it back on with a new password."
                  : "This login is switched off. Switch it off again to make sure every open session has ended. Nothing is emailed."}
              </label>
              <div>
                <button type="submit" style={{ ...buttonBase, color: "var(--color-danger)", borderColor: "var(--color-danger-border-strong)" }}>
                  {login.fields.Status === "active" ? "Switch off portal login" : "Switch off again"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {d.engagements.map((e) => {
        const f = e.rec.fields;
        const done = e.stages.filter((s) => s.rec.fields.DoneAt && !/^M1-/.test(s.rec.fields.Stage)).length;
        const total = e.stages.filter((s) => !/^M1-/.test(s.rec.fields.Stage)).length;
        return (
          <div key={e.rec.id} style={panel}>
            <p style={eyebrow}>
              {e.label} · {f.Billing} · {f.Status} · {done}/{total} stages
            </p>
            <p style={{ ...muted, marginBottom: "0.8rem" }}>
              Started {day(f.StartDate)} · target {day(f.TargetDate)}
              {f.Price ? ` · ${aud(f.Price)}` : ""}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {e.stages.map((s) => {
                const r = s.rec.fields;
                const overdue = !r.DoneAt && r.DueAt && new Date(r.DueAt).getTime() < now;
                return (
                  <form key={s.rec.id} action={stageAction} style={{ padding: "0.7rem 0.9rem", borderRadius: "0.6rem", background: "var(--color-bg-section)", border: overdue ? "1px solid var(--color-danger-border-strong)" : "1px solid transparent" }}>
                    <input type="hidden" name="code" value={c.ClientId} />
                    <input type="hidden" name="engagementId" value={e.rec.id} />
                    <input type="hidden" name="stage" value={r.Stage} />
                    <input type="hidden" name="wasDone" value={r.DoneAt ? "1" : "0"} />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center", justifyContent: "space-between" }}>
                      <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.88rem", color: "var(--color-text)", fontWeight: 700 }}>
                        <input type="checkbox" name="done" defaultChecked={!!r.DoneAt} />
                        {r.Stage} {s.name}
                      </label>
                      <span style={{ fontSize: "0.76rem", color: overdue ? "var(--color-danger)" : "var(--color-text-faint)" }}>
                        {r.DoneAt ? `done ${day(r.DoneAt)}` : r.DueAt ? `due ${day(r.DueAt)}${overdue ? " (overdue)" : ""}` : "no fixed date"}
                      </span>
                    </div>
                    <p style={{ ...muted, fontSize: "0.76rem", margin: "0.2rem 0 0.5rem" }}>Done when: {s.doneWhen}</p>
                    <div style={{ display: "grid", gridTemplateColumns: "6rem 1fr 1fr 1fr auto", gap: "0.5rem", alignItems: "center" }}>
                      <input name="hours" placeholder="hours" defaultValue={r.Hours ?? ""} style={field} />
                      <input name="blocker" placeholder="blocker" defaultValue={r.Blocker ?? ""} style={field} />
                      <input name="note" placeholder="note" defaultValue={r.Note ?? ""} style={field} />
                      <input name="evidenceUrl" placeholder="evidence link (https)" defaultValue={r.EvidenceUrl ?? ""} style={field} />
                      <button type="submit" style={buttonBase}>
                        Save
                      </button>
                    </div>
                  </form>
                );
              })}
            </div>
            {f.Billing === "monthly" && (
              <form action={startCycleAction} style={{ marginTop: "0.8rem" }}>
                <input type="hidden" name="code" value={c.ClientId} />
                <input type="hidden" name="engagementId" value={e.rec.id} />
                <button type="submit" style={buttonBase}>
                  Start this month&apos;s cycle
                </button>
              </form>
            )}
          </div>
        );
      })}

      <details style={panel}>
        <summary style={{ ...eyebrow, cursor: "pointer", marginBottom: 0 }}>Start a service</summary>
        <form action={addEngagementAction} style={{ marginTop: "1rem", display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "flex-end" }}>
          <input type="hidden" name="code" value={c.ClientId} />
          <div>
            <label style={label}>Service</label>
            <select name="service" style={field}>
              {SELLABLE_SERVICE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {SERVICES[k].label} ({SERVICES[k].billing})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={label}>Price (A$)</label>
            <input name="price" style={field} />
          </div>
          <div>
            <label style={label}>Start date (blank = today)</label>
            <input name="startDate" type="date" style={field} />
          </div>
          <button type="submit" style={primary}>
            Start service
          </button>
        </form>
      </details>

      <div style={panel}>
        <p style={eyebrow}>Activity</p>
        <form action={noteAction} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1rem" }}>
          <input type="hidden" name="code" value={c.ClientId} />
          <select name="type" style={{ ...field, width: "8rem" }} defaultValue="note">
            {ACTIVITY_TYPES.filter((t) => t !== "stage" && t !== "status").map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input name="summary" placeholder="What happened (no homeowner details)" required style={{ ...field, flex: 1, minWidth: "14rem" }} />
          <button type="submit" style={primary}>
            Add note
          </button>
        </form>
        {d.activity.length === 0 ? (
          <p style={muted}>Nothing logged yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.84rem", color: "var(--color-text)" }}>
            {d.activity.map((a) => (
              <div key={a.id}>
                <span style={{ color: "var(--color-text-faint)" }}>
                  {day(a.fields.At)} · {a.fields.Type} · {a.fields.By}
                </span>{" "}
                {a.fields.Summary}
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
