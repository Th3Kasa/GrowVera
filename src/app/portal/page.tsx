import type { Metadata } from "next";
import Link from "next/link";
import { Notice, Unavailable, eyebrow, muted, panel } from "@/app/admin/clients/ui";
import { crmReady, getClient, listEngagements, listStageRows, sortStages, stageMeta } from "@/lib/clientCrm";
import { SERVICES } from "@/lib/delivery/services";
import { requireStage } from "@/lib/portalSession";
import { logoutAction } from "./actions";
import { PortalShell, ghost } from "./ui";

export const metadata: Metadata = { title: "Your GrowVera portal", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const day = (iso?: string): string => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-AU", { timeZone: "Australia/Sydney", day: "numeric", month: "short", year: "numeric" }) : "";
};
const STATUS: Record<string, string> = { "not-started": "Not started", "in-progress": "In progress", blocked: "In progress", delivered: "Delivered" };

interface ServiceCard {
  id: string;
  label: string;
  status: string;
  stages: { name: string; doneAt: string; done: boolean }[];
}

/** Read-only: only the client's own services and stage names and done dates. No notes, blockers, prices, owners or activity. */
async function loadServices(clientRecId: string): Promise<{ business: string; cards: ServiceCard[] } | null> {
  const client = await getClient(clientRecId);
  if (!client) return null;
  const cards: ServiceCard[] = [];
  const engs = (await listEngagements(client.id))
    .filter((e) => e.fields.Service !== "sale" && e.fields.Status !== "cancelled")
    .sort((a, b) => (a.fields.StartDate ?? "").localeCompare(b.fields.StartDate ?? ""));
  for (const e of engs) {
    const rows = sortStages(e.fields.Service, await listStageRows(e.id));
    cards.push({
      id: e.id,
      label: SERVICES[e.fields.Service]?.label ?? e.fields.Service,
      status: STATUS[e.fields.Status] ?? "In progress",
      stages: rows.map((r) => ({ name: stageMeta(e.fields.Service, r.fields.Stage)?.name ?? r.fields.Stage, done: Boolean(r.fields.DoneAt), doneAt: day(r.fields.DoneAt) })),
    });
  }
  return { business: client.fields.Business, cards };
}

export default async function PortalHomePage(props: { searchParams: Promise<{ signout?: string }> }) {
  const cur = await requireStage("full");
  // A fixed flag, never text from the URL: the page chooses the words.
  const signOutFailed = (await props.searchParams).signout === "failed";
  let data: Awaited<ReturnType<typeof loadServices>> = null;
  let failed = false;
  if (crmReady()) {
    try {
      // The client is the signed-in session's own ClientId, never a value from the URL or a form.
      data = await loadServices(cur.user.fields.ClientId);
    } catch {
      failed = true;
    }
  }

  return (
    <PortalShell wide title={data ? data.business : "Your GrowVera portal"} intro="What we are building for you, and where each step is up to.">
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        <Link href="/portal/support" style={{ ...ghost, textDecoration: "none", display: "inline-block" }}>Message support</Link>
        <form action={logoutAction}>
          <button type="submit" style={ghost}>Sign out</button>
        </form>
      </div>
      {signOutFailed && <Notice tone="error">We could not sign you out just now. You are still signed in on this device. Select Sign out again in a moment.</Notice>}

      {!crmReady() ? <Unavailable /> : failed ? <Notice tone="error">Your services could not be loaded right now. Try again shortly.</Notice> : !data ? <Notice tone="error">We could not find your account details. Message support and we will sort it out.</Notice> : data.cards.length === 0 ? (
        <div style={panel}>
          <p style={muted}>Nothing is set up on your account yet. Your steps will appear here as soon as work starts.</p>
        </div>
      ) : (
        data.cards.map((c) => {
          const done = c.stages.filter((s) => s.done).length;
          return (
            <div key={c.id} style={panel}>
              <p style={eyebrow}>{c.status}{c.stages.length ? ` · ${done} of ${c.stages.length} steps done` : ""}</p>
              <h2 style={{ fontSize: "1.15rem", margin: "0 0 0.75rem", color: "var(--color-text)" }}>{c.label}</h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                {c.stages.map((s, i) => (
                  <li key={i} style={{ display: "flex", gap: "0.6rem", alignItems: "baseline", fontSize: "0.92rem", color: s.done ? "var(--color-text)" : "var(--color-text-muted)" }}>
                    <span aria-hidden="true" style={{ color: s.done ? "var(--color-accent)" : "var(--color-text-faint)" }}>{s.done ? "✓" : "○"}</span>
                    <span>
                      {s.name}
                      <span style={{ ...muted, fontSize: "0.78rem" }}>{s.done ? (s.doneAt ? ` · done ${s.doneAt}` : " · done") : " · to do"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </PortalShell>
  );
}
