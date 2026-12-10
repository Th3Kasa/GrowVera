"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { edit, gatedTransition } from "@/pipeline/leadgen/queue";
import type { LeadStore } from "@/pipeline/leadgen/store";
import { openStore } from "./local";

/**
 * The only admin. Every queue write is recorded against this name in the item's
 * history. Change it here if the owner changes; the CLI takes its own --by.
 */
const BY = "Basem";

type Work = (store: LeadStore, key: string, now: Date) => void | Promise<void>;

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Browsers submit textarea newlines as CRLF; the stored draft uses LF. */
function normaliseNewlines(draft: string): string {
  return draft.replace(/\r\n/g, "\n");
}

function draftFrom(formData: FormData): string {
  const draft = normaliseNewlines(text(formData, "draft"));
  if (!draft.trim()) throw new Error("the draft is empty");
  return draft;
}

/**
 * Runs one queue write. Checks the admin cookie and the local-availability rule,
 * then redirects back to /admin/queue with either ?ok= or ?error=.
 * redirect() throws internally, so it stays outside the try block.
 */
async function act(formData: FormData, done: string, work: Work): Promise<void> {
  if (!(await isAdminRequest())) redirect("/admin/login");
  let to = `/admin/queue?ok=${encodeURIComponent(done)}`;
  try {
    const store = await openStore();
    const key = text(formData, "key");
    if (!key) throw new Error("missing queue key");
    await work(store, key, new Date());
    revalidatePath("/admin/queue");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    to = `/admin/queue?error=${encodeURIComponent(message.slice(0, 500))}`;
  }
  redirect(to);
}

/** Saves the textarea as the draft. Only while pending_review. */
export async function saveDraft(formData: FormData): Promise<void> {
  await act(formData, "draft saved", (store, key, now) => {
    edit(store, key, draftFrom(formData), BY, now);
  });
}

/**
 * Approves one letter. If the textarea differs from the stored draft, the edit is
 * saved first, so the lint runs on exactly what was approved. A letter needs the
 * `confirmed` checkbox (checked on the phone); gatedTransition enforces that.
 */
export async function approve(formData: FormData): Promise<void> {
  await act(formData, "approved", async (store, key, now) => {
    const draft = draftFrom(formData);
    const stored = store.queue().find((q) => q.key === key);
    if (!stored) throw new Error(`no queue item ${key}`);
    if (draft !== normaliseNewlines(stored.draft)) edit(store, key, draft, BY, now);
    const note = text(formData, "note").trim();
    await gatedTransition(store, key, "approved", BY, now, {
      confirmed: text(formData, "confirmed") === "on",
      ...(note ? { note } : {}),
    });
  });
}

/** Rejects one item. A reason is required. */
export async function reject(formData: FormData): Promise<void> {
  await act(formData, "rejected", async (store, key, now) => {
    const reason = text(formData, "reason").trim();
    if (!reason) throw new Error("rejecting needs a reason");
    await gatedTransition(store, key, "rejected", BY, now, { note: reason });
  });
}

/** Approved -> printed. Runs the lint gate again on the current draft. */
export async function markPrinted(formData: FormData): Promise<void> {
  await act(formData, "marked printed", async (store, key, now) => {
    await gatedTransition(store, key, "printed", BY, now);
  });
}

/** Printed -> posted. Runs the lint gate and the weekly letter cap. */
export async function markPosted(formData: FormData): Promise<void> {
  await act(formData, "marked posted", async (store, key, now) => {
    await gatedTransition(store, key, "posted", BY, now);
  });
}
