import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Notice, eyebrow, muted, panel } from "@/app/admin/clients/ui";
import { beginTotpSetup, pathForStage, type TotpSetup } from "@/lib/portalAuth";
import { qrSvg } from "@/lib/portalQr";
import { currentPortal } from "@/lib/portalSession";
import { TotpConfirm } from "../../TotpConfirm";
import { PortalShell } from "../../ui";

export const metadata: Metadata = { title: "Two-step sign-in — GrowVera", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const code = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "1.05rem", letterSpacing: "0.12em", wordBreak: "break-all", userSelect: "all" } as const;

export default async function PortalTwoStepPage() {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  const stage = cur.session.fields.Stage;
  // Confirming the first code moves the session on to passkey-offer while the recovery codes are still on screen. The
  // route re-renders at that stage, so it must render (not redirect), with TotpConfirm in the same tree position so
  // its state (the one-time recovery codes) survives. The continue link inside TotpConfirm leads to the passkey page.
  if (stage !== "totp-setup" && stage !== "passkey-offer") redirect(pathForStage(stage));

  let setup: TotpSetup | null = null;
  let problem = "";
  if (stage === "totp-setup") {
    try {
      const r = await beginTotpSetup(cur);
      if (r.ok) setup = r;
      else problem = r.error;
    } catch {
      problem = "The portal is unavailable right now. Try again shortly.";
    }
  }

  return (
    <PortalShell title="Set up two-step sign-in" intro="Step 2 of 3. Add GrowVera to an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password or similar), then enter the 6-digit code it shows. You cannot reach the portal until this is confirmed.">
      {problem ? <Notice tone="error">{problem}</Notice> : null}
      {setup ? (
        <div style={panel}>
          <p style={eyebrow}>1. Add the key to your app</p>
          <p style={{ ...muted, marginBottom: "0.6rem" }}>In your app choose add account, then scan this QR code:</p>
          {/* Drawn on our side from the setup link: the secret never goes to an outside QR service. */}
          <div style={{ width: "11rem", maxWidth: "100%", margin: "0 0 0.9rem" }} dangerouslySetInnerHTML={{ __html: qrSvg(setup.otpauth, { title: "QR code for your authenticator app" }) }} />
          <p style={{ ...muted, marginBottom: "0.6rem" }}>If you cannot scan it, choose enter a setup key and type this key (time-based):</p>
          <p style={code}>{setup.secret}</p>
          <p style={{ ...muted, marginTop: "0.75rem", fontSize: "0.78rem" }}>
            On a phone with the app installed you can also <a href={setup.otpauth} style={{ color: "var(--color-accent)" }}>open the setup link</a>.
          </p>
        </div>
      ) : null}
      <div style={panel}>
        <p style={eyebrow}>{stage === "totp-setup" ? "2. Confirm the code" : "Recovery codes"}</p>
        {problem ? null : <TotpConfirm />}
      </div>
    </PortalShell>
  );
}
