"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmTotpAction, type TotpState } from "./actions";

const field = { width: "100%", padding: "0.7rem 0.8rem", borderRadius: "0.6rem", border: "1px solid var(--color-border-strong)", background: "var(--color-bg-section)", color: "var(--color-text)", fontSize: "1.1rem", letterSpacing: "0.2em", boxSizing: "border-box" } as const;
const button = { padding: "0.7rem 1.2rem", borderRadius: "999px", border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, cursor: "pointer" } as const;

/** Confirms the first authenticator code, then shows the 10 recovery codes once. They are not kept anywhere in the page after it is left. */
export function TotpConfirm() {
  const [state, action, pending] = useActionState<TotpState, FormData>(confirmTotpAction, {});
  if (state.recoveryCodes) {
    const text = state.recoveryCodes.join("\n");
    return (
      <div>
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Save your recovery codes</h2>
        <p style={{ fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "0.8rem" }}>
          These 10 codes get you back in if you lose your phone. Each works once. <strong>They are shown only now</strong>: copy them into a password manager or print this page.
        </p>
        <pre style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-border)", borderRadius: "0.6rem", padding: "1rem", fontSize: "1rem", lineHeight: 1.8, userSelect: "all" }}>{text}</pre>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", margin: "1rem 0" }}>
          <button type="button" style={{ ...button, background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border-strong)" }} onClick={() => void navigator.clipboard?.writeText(text)}>
            Copy codes
          </button>
          <button type="button" style={{ ...button, background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border-strong)" }} onClick={() => window.print()}>
            Print
          </button>
        </div>
        <Link href="/portal/setup/passkey" style={{ ...button, display: "inline-block", textDecoration: "none" }}>
          I have saved them: continue
        </Link>
      </div>
    );
  }
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
      <label htmlFor="code" style={{ fontSize: "0.85rem" }}>
        6-digit code from your app
      </label>
      <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={8} required style={field} />
      {state.error && (
        <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem" }}>
          {state.error}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} style={button}>
          Confirm
        </button>
      </div>
    </form>
  );
}
