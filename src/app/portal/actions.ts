"use server";

import { redirect } from "next/navigation";
import { changePassword, confirmTotpSetup, endSession, pathForStage, signInPassword, skipPasskey, verifySecondStep } from "@/lib/portalAuth";
import { clearPortalCookie, clientIp, currentPortal, setPortalCookie } from "@/lib/portalSession";

const str = (fd: FormData, name: string): string => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};
const back = (path: string, error: string): never => redirect(`${path}?error=${encodeURIComponent(error.slice(0, 300))}`);
const UNAVAILABLE = "The portal is unavailable right now. Try again shortly.";

/** Runs a portal step; a thrown store error becomes a plain message and nothing sensitive is logged. */
async function safely<T>(run: () => Promise<T>): Promise<T | { ok: false; error: string }> {
  try {
    return await run();
  } catch {
    return { ok: false, error: UNAVAILABLE };
  }
}

export async function loginAction(fd: FormData): Promise<void> {
  const ip = await clientIp();
  const r = await safely(() => signInPassword(str(fd, "username"), str(fd, "password"), ip));
  if (!r.ok) return back("/portal/login", r.error);
  await setPortalCookie(r.token, r.stage);
  redirect(pathForStage(r.stage));
}

export async function changePasswordAction(fd: FormData): Promise<void> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  const next = str(fd, "password");
  if (next !== str(fd, "confirm")) return back("/portal/setup/password", "The two passwords do not match.");
  const r = await safely(() => changePassword(cur, next));
  if (!r.ok) return back("/portal/setup/password", r.error);
  await setPortalCookie(r.token, r.stage);
  redirect(pathForStage(r.stage));
}

export interface TotpState {
  error?: string;
  /** Shown once, in the response to the confirming code, and never stored in plain. */
  recoveryCodes?: string[];
}

export async function confirmTotpAction(_prev: TotpState, fd: FormData): Promise<TotpState> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  const r = await safely(() => confirmTotpSetup(cur, str(fd, "code")));
  if (!r.ok) return { error: r.error };
  await setPortalCookie(r.token, r.stage);
  return { recoveryCodes: r.recoveryCodes };
}

export async function verifyAction(fd: FormData): Promise<void> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  const r = await safely(() => verifySecondStep(cur, str(fd, "code")));
  if (!r.ok) return back("/portal/verify", r.error);
  await setPortalCookie(r.token, r.stage);
  redirect(pathForStage(r.stage));
}

export async function skipPasskeyAction(): Promise<void> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  const r = await safely(() => skipPasskey(cur));
  if (!r.ok) return back("/portal/setup/passkey", r.error);
  await setPortalCookie(r.token, r.stage);
  redirect("/portal");
}

export async function logoutAction(): Promise<void> {
  const cur = await currentPortal();
  if (cur) {
    // Only drop the cookie once the database confirms the session is ended (or it already was). If the write failed, the
    // session row is still live: say so and keep the client signed in on this device, so Sign out can be tried again.
    const ended = await safely(() => endSession(cur));
    if (ended !== true && ended !== false) redirect("/portal?signout=failed");
  }
  await clearPortalCookie();
  redirect("/portal/login");
}
