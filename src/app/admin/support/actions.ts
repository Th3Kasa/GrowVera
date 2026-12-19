"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/adminGuard";
import { postAsBasem } from "@/lib/support/chat";

/** Basem replies in a client's channel. The admin cookie is checked here as well as by src/proxy.ts. */
export async function replyAsBasem(formData: FormData): Promise<void> {
  if (!(await isAdminRequest())) redirect("/admin/login");
  const clientId = String(formData.get("clientId") ?? "");
  const parent = formData.get("parentId");
  const made = await postAsBasem(clientId, { body: formData.get("body"), parentId: typeof parent === "string" && parent ? parent : undefined });
  const base = `/admin/support/${encodeURIComponent(clientId)}`;
  if (!made.ok) redirect(`${base}?error=${encodeURIComponent(made.error)}`);
  revalidatePath(base);
  revalidatePath("/admin/support");
  redirect(`${base}?ok=sent`);
}
