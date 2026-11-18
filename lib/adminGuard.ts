import { cookies } from "next/headers";
import { ADMIN_COOKIE, tokenValid } from "./auth";

/**
 * Server-side admin check, run inside each admin page and admin API route.
 * middleware.ts already gates /admin and /api/admin; this repeats the check
 * where the data is read, so a middleware bypass alone cannot expose it.
 */
export async function isAdminRequest(): Promise<boolean> {
  const store = await cookies();
  return tokenValid(store.get(ADMIN_COOKIE)?.value);
}
