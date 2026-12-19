import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { h1 } from "@/components/home/ui";
import ThreadList, { ReplyForm } from "@/components/support/ThreadList";
import { crmReady, getClient } from "@/lib/clientCrm";
import { adminThread, isUnreadForAdmin, markReadByAdmin } from "@/lib/support/chat";
import { Notice, Unavailable, eyebrow, muted, panel } from "../../clients/ui";
import { replyAsBasem } from "../actions";

export const metadata: Metadata = { title: "Client support — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ClientChannelPage(props: { params: Promise<{ clientId: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  if (!(await isAdminRequest())) redirect("/admin/login");
  if (!crmReady()) return <Unavailable />;
  const { clientId } = await props.params;
  const sp = await props.searchParams;
  const client = await getClient(clientId);
  if (!client) notFound();
  const msgs = await adminThread(client.id);
  const unreadIds = new Set(msgs.filter(isUnreadForAdmin).map((m) => m.id));
  await markReadByAdmin(client.id, new Date(), msgs); // after the list is built, so "New" badges still show; only what is shown
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p style={{ ...muted, marginBottom: "0.5rem" }}>
          <Link href="/admin/support" style={{ color: "var(--color-accent)" }}>
            ← All channels
          </Link>
        </p>
        <h1 style={h1}>{client.fields.Business || "Client"}</h1>
        {sp.error && <Notice tone="error">{sp.error}</Notice>}
        {sp.ok && <Notice tone="ok">Message sent.</Notice>}
        <div style={panel}>
          <p style={eyebrow}>Channel{unreadIds.size > 0 ? ` · ${unreadIds.size} new` : ""}</p>
          <ThreadList msgs={msgs} viewer="admin" unreadIds={unreadIds} replyAction={replyAsBasem} hidden={{ clientId: client.id }} />
        </div>
        <div style={panel}>
          <p style={eyebrow}>New message to this client</p>
          <ReplyForm action={replyAsBasem} hidden={{ clientId: client.id }} placeholder="Write to the client (text only)" submit="Send message" rows={4} />
        </div>
      </div>
    </div>
  );
}
