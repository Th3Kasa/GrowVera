import type { Metadata } from "next";
import { Notice, panel } from "@/app/admin/clients/ui";
import { requireStage } from "@/lib/portalSession";
import { skipPasskeyAction } from "../../actions";
import { PasskeyAdd } from "../../PasskeyButtons";
import { PortalShell, ghost } from "../../ui";

export const metadata: Metadata = { title: "Add a passkey — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalPasskeyPage(props: { searchParams: Promise<{ error?: string }> }) {
  await requireStage("passkey-offer");
  const sp = await props.searchParams;

  return (
    <PortalShell title="Add a passkey" intro="Step 3 of 3, optional. A passkey lets you sign in with your fingerprint, face or device PIN, with no password or code. You can skip this and still use your password and authenticator app.">
      {sp.error && <Notice tone="error">{sp.error}</Notice>}
      <div style={panel}>
        <PasskeyAdd />
      </div>
      <div style={panel}>
        <form action={skipPasskeyAction}>
          <button type="submit" style={ghost}>Skip for now</button>
        </form>
      </div>
    </PortalShell>
  );
}
