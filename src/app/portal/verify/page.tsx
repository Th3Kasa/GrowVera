import type { Metadata } from "next";
import { Notice, panel } from "@/app/admin/clients/ui";
import { requireStage } from "@/lib/portalSession";
import { logoutAction, verifyAction } from "../actions";
import { PortalShell, fieldLabel, form, ghost, input, submit } from "../ui";

export const metadata: Metadata = { title: "Enter your code — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalVerifyPage(props: { searchParams: Promise<{ error?: string }> }) {
  await requireStage("totp");
  const sp = await props.searchParams;

  return (
    <PortalShell title="Enter your code" intro="Enter the 6-digit code from your authenticator app. If you lost your phone, enter one of your recovery codes instead (each works once).">
      {sp.error && <Notice tone="error">{sp.error}</Notice>}
      <div style={panel}>
        <form action={verifyAction} style={form}>
          <div>
            <label htmlFor="code" style={fieldLabel}>Code</label>
            <input id="code" name="code" autoComplete="one-time-code" required maxLength={40} style={input} />
          </div>
          <div>
            <button type="submit" style={submit}>Continue</button>
          </div>
        </form>
      </div>
      <div style={panel}>
        <form action={logoutAction}>
          <button type="submit" style={ghost}>Cancel and sign out</button>
        </form>
      </div>
    </PortalShell>
  );
}
