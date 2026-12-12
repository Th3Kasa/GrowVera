import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { h1, mono } from "@/components/home/ui";
import { next as nextItem } from "@pipeline/leadgen/queue";
import type { QueueItem, QueueStatus } from "@pipeline/leadgen/types";
import { approve, markPosted, markPrinted, reject, saveDraft } from "./actions";
import { openStore, queueAvailable } from "./local";
import { readyToSend } from "@pipeline/leadgen/send";

export const metadata: Metadata = { title: "Outreach queue — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const STATUSES: QueueStatus[] = ["pending_review", "approved", "printed", "posted", "rejected", "cancelled"];
const STATUS_LABEL: Record<QueueStatus, string> = {
  pending_review: "Pending review",
  approved: "Approved",
  printed: "Printed",
  posted: "Posted",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const monoFont: CSSProperties = { fontFamily: mono };

const panel: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1rem",
  padding: "1.25rem",
  marginBottom: "1.25rem",
};
const eyebrow: CSSProperties = {
  fontSize: "0.72rem",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  color: "var(--color-text-faint)",
  marginBottom: "0.75rem",
};
const field: CSSProperties = {
  width: "100%",
  padding: "0.6rem 0.75rem",
  borderRadius: "0.6rem",
  border: "1px solid var(--color-border-strong)",
  background: "var(--color-bg-section)",
  color: "var(--color-text)",
  fontSize: "0.88rem",
  boxSizing: "border-box",
};
const buttonBase: CSSProperties = {
  padding: "0.6rem 1.1rem",
  borderRadius: "999px",
  fontSize: "0.85rem",
  fontWeight: 700,
  cursor: "pointer",
  border: "1px solid var(--color-border-strong)",
  background: "transparent",
  color: "var(--color-text-muted)",
};
const primary: CSSProperties = { ...buttonBase, background: "var(--color-accent)", color: "var(--color-on-accent)", border: "none" };
const danger: CSSProperties = { ...buttonBase, color: "var(--color-danger)", border: "1px solid var(--color-danger-border-strong)" };

function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  const style: CSSProperties =
    tone === "ok"
      ? { background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-glow)", color: "var(--color-accent)" }
      : { background: "var(--color-danger-soft)", border: "1px solid var(--color-danger-border-strong)", color: "var(--color-danger-light)" };
  return <div style={{ ...style, borderRadius: "0.85rem", padding: "0.85rem 1.1rem", marginBottom: "1.25rem", fontSize: "0.85rem", wordBreak: "break-word" }}>{children}</div>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-hairline)", borderRadius: "0.75rem", padding: "0.75rem 1rem", minWidth: "7.5rem" }}>
      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800, color: "var(--color-accent)" }}>{value}</p>
      <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{label}</p>
    </div>
  );
}

function Unavailable() {
  return (
    <div style={panel}>
      <p style={eyebrow}>Not available here</p>
      <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
        The outreach queue runs on Basem&apos;s computer. Run <code style={monoFont}>LEADGEN_ADMIN=1 npm run dev</code> and open /admin/queue, or use{" "}
        <code style={monoFont}>npm run leads -- queue next</code>.
      </p>
    </div>
  );
}

export default async function QueuePage(props: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const sp = await props.searchParams;

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 style={h1}>Outreach queue</h1>
        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", margin: "0.4rem 0 1.5rem" }}>
          Each email sequence is checked before it is approved. Basem approves the first 3 prospects one at a time; after that the system approves within the same checks. No letters, no calls.
        </p>

        {sp.error && <Notice tone="error">{sp.error}</Notice>}
        {sp.ok && <Notice tone="ok">Done: {sp.ok}.</Notice>}

        {!queueAvailable() ? (
          <Unavailable />
        ) : (
          <QueueBody />
        )}
      </div>
    </div>
  );
}

async function QueueBody() {
  const store = await openStore();
  const queue = store.queue();

  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<QueueStatus, number>;
  for (const q of queue) counts[q.status] += 1;

  const held = queue.filter((q) => q.status === "pending_review" && q.hold);
  const current = nextItem(store);
  const inFlight = queue.filter((q) => q.status === "approved" || q.status === "printed");
  // Emails are sent by Basem from Basem's own mailbox: the page builds a mailto link and sends nothing.
  const isEmail = (q: QueueItem) => q.step !== "letter" && q.step !== "call";
  const mail = new Map<string, { mailto?: string; error?: string }>();
  for (const q of inFlight.filter(isEmail)) {
    try {
      mail.set(q.key, { mailto: (await readyToSend(q.draft)).mailto });
    } catch (error) {
      mail.set(q.key, { error: error instanceof Error ? error.message : String(error) });
    }
  }

  return (
    <>
      <div style={panel}>
        <p style={eyebrow}>Counts</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
          {STATUSES.map((s) => (
            <Stat key={s} label={STATUS_LABEL[s]} value={counts[s]} />
          ))}
          <Stat label="Held (owner decides)" value={held.length} />
        </div>
      </div>

      <div style={panel}>
        <p style={eyebrow}>Next to review</p>
        {current ? <ReviewItem item={current} /> : <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)" }}>Nothing waiting for review.</p>}
      </div>

      <div style={panel}>
        <p style={eyebrow}>Approved: to send or print</p>
        {inFlight.length === 0 ? (
          <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)" }}>Nothing approved or printed yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {inFlight.map((q) => (
              <form
                key={q.key}
                action={q.status === "approved" && !isEmail(q) ? markPrinted : markPosted}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.6rem", padding: "0.7rem 0.9rem", borderRadius: "0.6rem", background: "var(--color-bg-section)" }}
              >
                <input type="hidden" name="key" value={q.key} />
                <span style={{ fontSize: "0.85rem", color: "var(--color-text)", ...monoFont }}>
                  {q.key} <span style={{ color: "var(--color-text-faint)", fontFamily: "inherit" }}>· {STATUS_LABEL[q.status]}</span>
                </span>
                {isEmail(q) && mail.get(q.key)?.mailto && (
                  <a href={mail.get(q.key)!.mailto} style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--color-accent)" }}>
                    Open in mail app (send from help@growvera.com.au)
                  </a>
                )}
                {isEmail(q) && mail.get(q.key)?.error && <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", flexBasis: "100%" }}>Not ready to send: {mail.get(q.key)!.error}</span>}
                <button type="submit" style={primary} disabled={isEmail(q) && !mail.get(q.key)?.mailto}>
                  {isEmail(q) ? "Mark sent" : q.status === "approved" ? "Mark printed" : "Mark posted"}
                </button>
              </form>
            ))}
          </div>
        )}
      </div>

      <div style={panel}>
        <p style={eyebrow}>Held</p>
        {held.length === 0 ? (
          <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)" }}>No held items.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {held.map((q) => (
              <div key={q.key} style={{ padding: "0.7rem 0.9rem", borderRadius: "0.6rem", background: "var(--color-bg-section)" }}>
                <p style={{ ...monoFont, fontSize: "0.85rem", color: "var(--color-text)" }}>{q.key}</p>
                <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>held: the owner decides. {q.hold}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ReviewItem({ item }: { item: QueueItem }) {
  return (
    <form style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <input type="hidden" name="key" value={item.key} />

      <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "0.35rem 1rem", fontSize: "0.85rem", margin: 0 }}>
        <dt style={{ color: "var(--color-text-faint)" }}>Key</dt>
        <dd style={{ margin: 0, ...monoFont, color: "var(--color-text)" }}>{item.key}</dd>
        <dt style={{ color: "var(--color-text-faint)" }}>Signal</dt>
        <dd style={{ margin: 0, color: "var(--color-text)" }}>{item.signal ?? "none"}</dd>
        <dt style={{ color: "var(--color-text-faint)" }}>Template</dt>
        <dd style={{ margin: 0, color: "var(--color-text)" }}>{item.template}</dd>
      </dl>

      {item.lint && (
        <div>
          <p style={{ fontSize: "0.8rem", color: item.lint.ok ? "var(--color-accent)" : "var(--color-danger)", marginBottom: "0.4rem" }}>
            Last lint: {item.lint.ok ? "passed" : "failed"} ({item.lint.at})
          </p>
          <pre style={{ ...monoFont, fontSize: "0.78rem", whiteSpace: "pre-wrap", wordBreak: "break-word", background: "var(--color-bg-section)", padding: "0.75rem", borderRadius: "0.6rem", color: "var(--color-text-muted)", margin: 0 }}>
            {item.lint.report}
          </pre>
        </div>
      )}

      <label htmlFor="draft" style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
        Draft (editable until approved)
      </label>
      <textarea id="draft" name="draft" rows={28} defaultValue={item.draft} style={{ ...field, ...monoFont, fontSize: "0.82rem", lineHeight: 1.5, resize: "vertical" }} />

      {(item.sequence ?? []).map((d, i) => (
        <div key={i}>
          <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>Email {i + 2} (approved and sent with email 1; read-only)</div>
          <pre style={{ ...monoFont, fontSize: "0.82rem", lineHeight: 1.5, whiteSpace: "pre-wrap", margin: 0, padding: "0.75rem", border: "1px solid var(--color-border)", borderRadius: 6 }}>{d}</pre>
        </div>
      ))}
      {item.drafting && (
        <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
          Drafted by {item.drafting.model} ({item.drafting.promptVersion}); code gate: {item.drafting.verdict}
          {item.drafting.reasons.length ? `: ${item.drafting.reasons.join("; ")}` : ""}
        </div>
      )}

      <label style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.85rem", color: "var(--color-text)" }}>
        <input type="checkbox" name="confirmed" style={{ marginTop: "0.25rem" }} />
        <span>I opened their site on my phone today and the finding is still true</span>
      </label>

      <input name="note" placeholder="Note for approval (optional)" style={field} />
      <input name="reason" placeholder="Reason (required to reject)" style={field} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
        <button type="submit" formAction={approve} style={primary}>
          Approve
        </button>
        <button type="submit" formAction={saveDraft} style={buttonBase}>
          Save edit
        </button>
        <button type="submit" formAction={reject} style={danger}>
          Reject
        </button>
      </div>
    </form>
  );
}
