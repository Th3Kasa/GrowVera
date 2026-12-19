import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { h1 } from "@/components/home/ui";
import { crmReady, getClient } from "@/lib/clientCrm";
import { adminChannels } from "@/lib/support/chat";
import { Notice, Stat, Unavailable, eyebrow, muted, panel } from "../clients/ui";

export const metadata: Metadata = { title: "Support inbox — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const when = (iso: string) => new Date(iso).toLocaleString("en-AU", { timeZone: "Australia/Sydney", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function SupportInboxPage() {
  if (!(await isAdminRequest())) redirect("/admin/login");
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 style={h1}>Support inbox</h1>
        <p style={{ ...muted, margin: "0.4rem 0 1.5rem" }}>Every client channel, newest first. A flagged channel is one the assistant handed to you.</p>
        {crmReady() ? <Channels /> : <Unavailable />}
      </div>
    </div>
  );
}

async function Channels() {
  const channels = await adminChannels();
  const named = await Promise.all(channels.map(async (c) => ({ c, name: (await getClient(c.clientId))?.fields.Business || "Unknown client" })));
  const unread = channels.reduce((n, c) => n + c.unread, 0);
  const flagged = channels.filter((c) => c.handoffOpen).length;
  return (
    <>
      <div style={{ ...panel, display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
        <Stat label="Unread" value={unread} tone={unread ? "warn" : undefined} />
        <Stat label="Flagged by assistant" value={flagged} tone={flagged ? "warn" : undefined} />
        <Stat label="Channels" value={channels.length} />
      </div>
      <div style={panel}>
        <p style={eyebrow}>Client channels</p>
        {named.length === 0 ? (
          <Notice tone="ok">No client has written yet.</Notice>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.5rem" }}>
            {named.map(({ c, name }) => (
              <li key={c.clientId}>
                <Link href={`/admin/support/${encodeURIComponent(c.clientId)}`} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.4rem 1rem", minHeight: "2.75rem", padding: "0.7rem 0.9rem", border: "1px solid var(--color-border)", borderRadius: "0.75rem", textDecoration: "none", color: "var(--color-text)", background: "var(--color-bg-section)" }}>
                  <span style={{ fontWeight: 700, overflowWrap: "anywhere" }}>{name}</span>
                  <span style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    {c.handoffOpen && <strong style={{ color: "var(--color-danger)" }}>Flagged</strong>}
                    {c.unread > 0 && <strong style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", borderRadius: "999px", padding: "0.1rem 0.55rem" }}>{c.unread} new</strong>}
                    <span>
                      {c.total} message{c.total === 1 ? "" : "s"} · last {when(c.lastAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
