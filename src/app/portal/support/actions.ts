"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pathForStage } from "@/lib/portalAuth";
import { currentPortal } from "@/lib/portalSession";
import { respondToClientMessage } from "@/lib/support/agent";
import { postAsClient, scopeFor } from "@/lib/support/chat";

/**
 * A client posts in their own channel. The channel is NEVER read from the form: it comes from the signed-in portal session
 * (PortalUsers.ClientId), and a session that has not finished sign-in (password change, 2FA) is sent back to its next step.
 */
export async function sendClientMessage(formData: FormData): Promise<void> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  if (cur.session.fields.Stage !== "full") redirect(pathForStage(cur.session.fields.Stage));
  const scope = scopeFor(cur.user.fields.ClientId);
  const parent = formData.get("parentId");
  const made = await postAsClient(scope, { body: formData.get("body"), parentId: typeof parent === "string" && parent ? parent : undefined });
  if (!made.ok) redirect(`/portal/support?error=${encodeURIComponent(made.error)}`);
  await respondToClientMessage(scope, made.message);
  revalidatePath("/portal/support");
  redirect("/portal/support?sent=1");
}
