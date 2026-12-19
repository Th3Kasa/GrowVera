import type { CSSProperties } from "react";
import { SITE } from "@/lib/site";
import { ASSISTANT_LABEL, toThreads, type MessageRec } from "@/lib/support/chat";
import { buttonBase, field, label, muted, primary } from "@/app/admin/clients/ui";

/**
 * The Slack-style thread list shared by the client portal and /admin/support: top-level messages in order, each with its
 * replies indented under it and a reply box that opens without JavaScript. Server component, no client state.
 */

export type Viewer = "client" | "admin";

const when = (iso: string): string =>
  new Date(iso).toLocaleString("en-AU", { timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short" });

const chip: CSSProperties = { fontSize: "0.7rem", fontWeight: 700, padding: "0.1rem 0.5rem", borderRadius: "999px", whiteSpace: "nowrap" };

function Message({ m, viewer, unread }: { m: MessageRec; viewer: Viewer; unread: boolean }) {
  const f = m.fields;
  const name = f.Author === "assistant" ? ASSISTANT_LABEL : f.Author === "basem" ? SITE.founderFirstName : viewer === "client" ? "You" : "Client";
  return (
    <div
      id={`m-${m.id}`}
      style={{
        background: f.Author === "assistant" ? "var(--color-bg-section)" : "transparent",
        border: f.Author === "assistant" ? "1px solid var(--color-hairline)" : "none",
        borderRadius: "0.75rem",
        padding: f.Author === "assistant" ? "0.7rem 0.85rem" : "0.2rem 0",
      }}
    >
      <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.45rem", margin: "0 0 0.25rem", fontSize: "0.82rem" }}>
        <strong style={{ color: "var(--color-text)" }}>{name}</strong>
        <span style={{ color: "var(--color-text-faint)" }}>{when(f.At)}</span>
        {f.Kind === "handoff" && <span style={{ ...chip, background: "var(--color-accent-soft)", color: "var(--color-accent)", border: "1px solid var(--color-accent-glow)" }}>Flagged for {SITE.founderFirstName}</span>}
        {unread && <span style={{ ...chip, background: "var(--color-accent)", color: "var(--color-on-accent)" }}>New</span>}
      </p>
      <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.6, color: "var(--color-text)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{f.Body}</p>
    </div>
  );
}

export function ReplyForm({ action, hidden, placeholder, submit, rows = 3 }: { action: (fd: FormData) => Promise<void>; hidden: Record<string, string>; placeholder?: string; submit: string; rows?: number }) {
  const id = `body-${Object.values(hidden).join("-") || "new"}`;
  return (
    <form action={action} style={{ display: "grid", gap: "0.5rem", marginTop: "0.6rem" }}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label htmlFor={id} style={label}>
        {placeholder ?? "Your message"}
      </label>
      <textarea id={id} name="body" required maxLength={2000} rows={rows} style={{ ...field, fontSize: "1rem", minHeight: "5.5rem", resize: "vertical", fontFamily: "inherit" }} />
      <button type="submit" style={{ ...primary, minHeight: "2.75rem", justifySelf: "start", padding: "0.6rem 1.4rem", fontSize: "0.9rem" }}>
        {submit}
      </button>
    </form>
  );
}

export default function ThreadList({ msgs, viewer, unreadIds, replyAction, hidden = {} }: { msgs: MessageRec[]; viewer: Viewer; unreadIds: ReadonlySet<string>; replyAction: (fd: FormData) => Promise<void>; hidden?: Record<string, string> }) {
  const threads = toThreads(msgs);
  if (!threads.length) return <p style={muted}>No messages yet. Say hello below.</p>;
  return (
    <div style={{ display: "grid", gap: "0.9rem" }}>
      {threads.map(({ root, replies }) => (
        <article key={root.id} aria-label={`Thread from ${when(root.fields.At)}`} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1rem" }}>
          <Message m={root} viewer={viewer} unread={unreadIds.has(root.id)} />
          {replies.length > 0 && (
            <div style={{ display: "grid", gap: "0.7rem", marginTop: "0.8rem", paddingLeft: "0.85rem", borderLeft: "2px solid var(--color-border-strong)" }}>
              {replies.map((r) => (
                <Message key={r.id} m={r} viewer={viewer} unread={unreadIds.has(r.id)} />
              ))}
            </div>
          )}
          <details style={{ marginTop: "0.7rem" }}>
            <summary style={{ ...buttonBase, display: "inline-flex", alignItems: "center", minHeight: "2.75rem", padding: "0.5rem 1.1rem", listStyle: "none" }}>
              Reply in thread{replies.length ? ` (${replies.length})` : ""}
            </summary>
            <ReplyForm action={replyAction} hidden={{ ...hidden, parentId: root.id }} placeholder="Reply" submit="Send reply" rows={3} />
          </details>
        </article>
      ))}
    </div>
  );
}
