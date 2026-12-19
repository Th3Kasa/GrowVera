import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { h1 } from "@/components/home/ui";
import ThreadList, { ReplyForm } from "@/components/support/ThreadList";
import { pathForStage } from "@/lib/portalAuth";
import { GUIDE_PATH } from "@/lib/portalInvite";
import { currentPortal } from "@/lib/portalSession";
import { crmReady } from "@/lib/clientCrm";
import { SITE } from "@/lib/site";
import { ASSISTANT_LABEL, BODY_MAX, clientThread, isUnreadForClient, markReadByClient, scopeFor } from "@/lib/support/chat";
import { Notice, Unavailable, eyebrow, muted, panel } from "@/app/admin/clients/ui";
import { sendClientMessage } from "./actions";

export const metadata: Metadata = { title: "Support — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalSupportPage(props: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  if (cur.session.fields.Stage !== "full") redirect(pathForStage(cur.session.fields.Stage));
  const sp = await props.searchParams;

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 style={h1}>Support</h1>
        <p style={{ ...muted, margin: "0.4rem 0 1.25rem", lineHeight: 1.6 }}>
          Message {SITE.founderFirstName} here, any time. Our {ASSISTANT_LABEL} answers setup and sign-in questions straight away, and anything else goes to {SITE.founderFirstName} to answer himself.
        </p>

        <div style={{ ...panel, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.25rem", justifyContent: "space-between" }}>
          <div>
            <p style={eyebrow}>Prefer to talk?</p>
            <p style={{ margin: 0, fontSize: "1rem", color: "var(--color-text)" }}>
              Call {SITE.founderFirstName} on{" "}
              <a href={SITE.phoneHref} style={{ color: "var(--color-accent)", fontWeight: 700, whiteSpace: "nowrap" }}>
                {SITE.phone}
              </a>
            </p>
          </div>
          <a href={SITE.phoneHref} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "2.75rem", padding: "0.6rem 1.4rem", borderRadius: "999px", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, fontSize: "0.9rem", textDecoration: "none" }}>
            Call now
          </a>
        </div>

        <div style={panel}>
          <p style={eyebrow}>Portal guide</p>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--color-text)" }}>
            <a href={GUIDE_PATH} style={{ color: "var(--color-accent)", fontWeight: 700 }}>
              Download the portal guide (PDF)
            </a>
          </p>
        </div>

        {sp.error && <Notice tone="error">{sp.error}</Notice>}
        {sp.sent && <Notice tone="ok">Message sent.</Notice>}
        {crmReady() ? <Chat clientId={cur.user.fields.ClientId} /> : <Unavailable />}
      </div>
    </div>
  );
}

async function Chat({ clientId }: { clientId: string }) {
  // The channel is the signed-in client, taken from the session above and nowhere else.
  const scope = scopeFor(clientId);
  const msgs = await clientThread(scope);
  const unreadIds = new Set(msgs.filter(isUnreadForClient).map((m) => m.id));
  await markReadByClient(scope, new Date(), msgs); // after the list is built, so the "New" badges still show; only what is shown
  return (
    <>
      <div style={panel}>
        <p style={eyebrow}>
          Your conversation{unreadIds.size > 0 ? ` · ${unreadIds.size} new` : ""}
        </p>
        <ThreadList msgs={msgs} viewer="client" unreadIds={unreadIds} replyAction={sendClientMessage} />
      </div>
      <div style={panel}>
        <p style={eyebrow}>New message</p>
        <ReplyForm action={sendClientMessage} hidden={{}} placeholder={`Write to ${SITE.founderFirstName} (text only, up to ${BODY_MAX} characters)`} submit="Send message" rows={4} />
        <p style={{ ...muted, marginTop: "0.75rem", fontSize: "0.78rem" }}>
          Never type a password or a login code here. {ASSISTANT_LABEL} cannot change anything on your account.
        </p>
      </div>
    </>
  );
}
