import type { LeadStore } from "@/pipeline/leadgen/store";

/**
 * The letter queue is a LOCAL store (pipeline/.leadgen) on the founder's computer.
 * It never exists on the hosted site (Vercel today, Cloudflare Workers next), so
 * the page and its actions stay off unless this is `next dev` (NODE_ENV
 * development) AND LEADGEN_ADMIN=1 is set. No host-specific variable is read.
 *
 * This file is not a server action file, so it may hold plain helpers.
 */
export function queueAvailable(): boolean {
  return process.env.NODE_ENV === "development" && process.env.LEADGEN_ADMIN === "1";
}

/**
 * Opens the default local store. Throws when the queue is not available here.
 * The store (node:fs) is imported only at this point, so the hosted site never
 * loads it.
 */
export async function openStore(): Promise<LeadStore> {
  if (!queueAvailable()) throw new Error("The letter queue runs on Basem's computer, not on this host.");
  const { LeadStore } = await import("@/pipeline/leadgen/store");
  return new LeadStore();
}
