"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import * as crm from "@/lib/clientCrm";
import { ADMIN_LOGIN, adminDisable, adminInvite, adminReissue } from "@/lib/portalInviteAdmin";

/** The only admin. Every write is recorded against this name in ClientActivity and the stage row. */
const BY = "Basem";

type Result = { ok: true; to?: string } | crm.Err;

const text = (fd: FormData, name: string): string => {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
};
/** Only the form fields that were filled in, under the names the CRM validators use. */
function given(fd: FormData, names: string[]): Record<string, string> {
  const o: Record<string, string> = {};
  for (const n of names) if (text(fd, n) !== "") o[n] = text(fd, n);
  return o;
}

/**
 * Runs one write: checks the admin cookie and that the CRM is available, then redirects with ?ok= or ?error=.
 * redirect() throws internally, so it stays outside the try block.
 */
async function act(back: string, done: string, work: () => Promise<Result>): Promise<void> {
  if (!(await isAdminRequest())) redirect("/admin/login");
  let to = `${back}?ok=${encodeURIComponent(done)}`;
  try {
    if (!crm.crmReady()) throw new Error("the client CRM needs CRM_BACKEND=d1 and the 0017 migration");
    const r = await work();
    if (!r.ok) throw new Error(r.error);
    if (r.to) to = `${r.to}?ok=${encodeURIComponent(done)}`;
    revalidatePath("/admin/clients");
    revalidatePath(back);
  } catch (error) {
    to = `${back}?error=${encodeURIComponent((error instanceof Error ? error.message : String(error)).slice(0, 500))}`;
  }
  redirect(to);
}

async function withClient(code: string, run: (c: crm.ClientRec) => Promise<Result>): Promise<Result> {
  const c = await crm.getClient(code);
  return c ? run(c) : { ok: false, error: "client not found", status: 404 };
}

const detail = (fd: FormData) => `/admin/clients/${encodeURIComponent(text(fd, "code"))}`;

export async function createClientAction(fd: FormData): Promise<void> {
  await act("/admin/clients", "client created", async () => {
    const r = await crm.createClient(given(fd, ["business", "trade", "abn", "contactName", "contactEmail", "contactPhone", "areas", "website", "source", "nextAction", "nextActionAt", "notes", "monthlyValue"]), BY);
    return r.ok ? { ok: true, to: `/admin/clients/${r.client.fields.ClientId}` } : r;
  });
}

export async function statusAction(fd: FormData): Promise<void> {
  await act(detail(fd), "status changed", () =>
    withClient(text(fd, "code"), (c) => crm.setClientStatus(c, text(fd, "status"), { note: text(fd, "note") }, BY)),
  );
}

export async function updateFieldsAction(fd: FormData): Promise<void> {
  // Blank clears an optional field; numbers are only sent when filled in.
  const input: Record<string, unknown> = {};
  for (const n of ["contactName", "contactEmail", "contactPhone", "abn", "areas", "website", "source", "owner", "nextAction", "nextActionAt", "notes"]) input[n] = text(fd, n);
  for (const n of ["monthlyValue", "lifetimeValue"]) if (text(fd, n) !== "") input[n] = text(fd, n);
  await act(detail(fd), "client updated", () => withClient(text(fd, "code"), (c) => crm.updateClientFields(c, input, BY)));
}

export async function addEngagementAction(fd: FormData): Promise<void> {
  await act(detail(fd), "service started", () =>
    withClient(text(fd, "code"), (c) => crm.addEngagement(c, { service: text(fd, "service"), price: text(fd, "price"), startDate: text(fd, "startDate"), notes: text(fd, "notes") || undefined }, BY)),
  );
}

export async function stageAction(fd: FormData): Promise<void> {
  await act(detail(fd), "stage saved", async () => {
    const eng = await crm.getEngagement(text(fd, "engagementId"));
    if (!eng) return { ok: false, error: "engagement not found", status: 404 };
    const wasDone = text(fd, "wasDone") === "1";
    const nowDone = fd.get("done") === "on";
    const input: crm.StageInput = {
      stage: text(fd, "stage"),
      blocker: text(fd, "blocker"),
      note: text(fd, "note"),
      evidenceUrl: text(fd, "evidenceUrl"),
      ...(text(fd, "hours") !== "" ? { hours: text(fd, "hours") } : {}),
      // Only send done when the box changed, so saving a note on a finished stage does not move its done time.
      ...(wasDone !== nowDone ? { done: nowDone } : {}),
    };
    const r = await crm.updateEngagementStage(eng, input, BY);
    return r.ok ? { ok: true } : r;
  });
}

export async function startCycleAction(fd: FormData): Promise<void> {
  await act(detail(fd), "monthly cycle started", async () => {
    const eng = await crm.getEngagement(text(fd, "engagementId"));
    if (!eng) return { ok: false, error: "engagement not found", status: 404 };
    const r = await crm.startMonthlyCycle(eng, BY);
    return r.ok ? { ok: true } : r;
  });
}

export async function noteAction(fd: FormData): Promise<void> {
  await act(detail(fd), "note added", () => withClient(text(fd, "code"), (c) => crm.addNote(c, text(fd, "type"), text(fd, "summary"), BY)));
}

/**
 * Portal onboarding. The admin check (isAdminRequest) runs first inside adminInvite / adminReissue
 * (src/lib/portalInviteAdmin.ts); the returned address never carries the temporary password.
 */
export async function inviteAction(fd: FormData): Promise<void> {
  const to = await adminInvite(fd, isAdminRequest);
  if (to !== ADMIN_LOGIN) revalidatePath("/admin/clients");
  redirect(to);
}

/** Reissue login; with reset=1 and confirm=reset it also clears two-step sign-in and passkeys. */
export async function reissueAction(fd: FormData): Promise<void> {
  const to = await adminReissue(fd, isAdminRequest);
  if (to !== ADMIN_LOGIN) {
    revalidatePath("/admin/clients");
    revalidatePath(detail(fd));
  }
  redirect(to);
}

/** Switch off a client's portal login (confirm=switch-off): they can no longer sign in. Sends nothing. */
export async function disableLoginAction(fd: FormData): Promise<void> {
  const to = await adminDisable(fd, isAdminRequest);
  if (to !== ADMIN_LOGIN) {
    revalidatePath("/admin/clients");
    revalidatePath(detail(fd));
  }
  redirect(to);
}
