import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Notice, panel } from "@/app/admin/clients/ui";
import { pathForStage } from "@/lib/portalAuth";
import { currentPortal } from "@/lib/portalSession";
import { loginAction } from "../actions";
import { PasskeySignIn } from "../PasskeyButtons";
import { PortalShell, fieldLabel, form, input, submit } from "../ui";

export const metadata: Metadata = { title: "Client sign-in — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalLoginPage(props: { searchParams: Promise<{ error?: string }> }) {
  const cur = await currentPortal();
  if (cur) redirect(pathForStage(cur.session.fields.Stage));
  const sp = await props.searchParams;

  return (
    <PortalShell title="Client sign-in" intro="Sign in with the email we set your login up with. First time here? Use the temporary password from your invitation email.">
      {sp.error && <Notice tone="error">{sp.error}</Notice>}
      <div style={panel}>
        <form action={loginAction} style={form}>
          <div>
            <label htmlFor="username" style={fieldLabel}>Email</label>
            <input id="username" name="username" type="email" autoComplete="username" required maxLength={200} style={input} />
          </div>
          <div>
            <label htmlFor="password" style={fieldLabel}>Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={500} style={input} />
          </div>
          <div>
            <button type="submit" style={submit}>Sign in</button>
          </div>
        </form>
      </div>
      <div style={panel}>
        <PasskeySignIn />
      </div>
    </PortalShell>
  );
}
