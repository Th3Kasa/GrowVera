"use client";

import { useState } from "react";
import { startAuthentication, startRegistration, browserSupportsWebAuthn } from "@simplewebauthn/browser";

const ENDPOINT = "/api/portal/passkey";

async function post(body: Record<string, unknown>): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}

const friendly = (err: unknown): string => {
  const name = (err as { name?: string })?.name;
  if (name === "NotAllowedError") return "That was cancelled or timed out. Try again.";
  if (name === "InvalidStateError") return "This device already has a passkey for your account.";
  return "Your device could not complete that. You can use your password instead.";
};

const button = { padding: "0.7rem 1.2rem", borderRadius: "999px", border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, cursor: "pointer" } as const;

/** "Sign in with a passkey" on the login page. */
export function PasskeySignIn() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    setMsg("");
    if (!browserSupportsWebAuthn()) return setMsg("This browser does not support passkeys. Use your password instead.");
    setBusy(true);
    try {
      const o = await post({ op: "login-options" });
      if (!o.ok) return setMsg(String(o.data.error ?? "Could not start."));
      const response = await startAuthentication({ optionsJSON: o.data.options as never });
      const v = await post({ op: "login-verify", ref: o.data.ref, response });
      if (!v.ok) return setMsg(String(v.data.error ?? "That passkey did not work."));
      window.location.assign(String(v.data.next ?? "/portal"));
    } catch (err) {
      setMsg(friendly(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button type="button" onClick={run} disabled={busy} style={{ ...button, background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border-strong)" }}>
        Sign in with a passkey
      </button>
      {msg && <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem", marginTop: "0.6rem" }}>{msg}</p>}
    </div>
  );
}

/** "Add a passkey" on the setup page. */
export function PasskeyAdd() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    setMsg("");
    if (!browserSupportsWebAuthn()) return setMsg("This browser does not support passkeys. Select Skip for now: you can still sign in with your password and authenticator app.");
    setBusy(true);
    try {
      const o = await post({ op: "register-options" });
      if (!o.ok) return setMsg(String(o.data.error ?? "Could not start."));
      const response = await startRegistration({ optionsJSON: o.data.options as never });
      const v = await post({ op: "register-verify", response, label: navigator.platform || "Passkey" });
      if (!v.ok) return setMsg(String(v.data.error ?? "The passkey could not be saved."));
      window.location.assign(String(v.data.next ?? "/portal"));
    } catch (err) {
      setMsg(friendly(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button type="button" onClick={run} disabled={busy} style={button}>
        Add a passkey
      </button>
      {msg && <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem", marginTop: "0.6rem" }}>{msg}</p>}
    </div>
  );
}
