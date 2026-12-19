import type { Metadata } from "next";
import { Notice, panel } from "@/app/admin/clients/ui";
import { requireStage } from "@/lib/portalSession";
import { changePasswordAction } from "../../actions";
import { PortalShell, fieldLabel, form, input, submit } from "../../ui";

export const metadata: Metadata = { title: "Choose a password — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalPasswordPage(props: { searchParams: Promise<{ error?: string }> }) {
  await requireStage("change-password");
  const sp = await props.searchParams;

  return (
    <PortalShell title="Choose your password" intro="Step 1 of 3. Your temporary password worked once and is now spent. Choose a new password to continue. You cannot reach the portal until this is done.">
      {sp.error && <Notice tone="error">{sp.error}</Notice>}
      <div style={panel}>
        <form action={changePasswordAction} style={form}>
          <div>
            <label htmlFor="password" style={fieldLabel}>New password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" required maxLength={500} style={input} />
          </div>
          <div>
            <label htmlFor="confirm" style={fieldLabel}>Confirm new password</label>
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" required maxLength={500} style={input} />
          </div>
          <div>
            <button type="submit" style={submit}>Save password</button>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
