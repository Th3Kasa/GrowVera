import { LeadStore } from "@/pipeline/leadgen/store";

/**
 * The letter queue is a LOCAL store (pipeline/.leadgen) on the founder's computer.
 * It never exists on Vercel, so the page and its actions stay off unless both
 * the Vercel flag is absent and LEADGEN_ADMIN=1 is set.
 *
 * This file is not a server action file, so it may hold plain helpers.
 */
export function queueAvailable(): boolean {
  return !process.env.VERCEL && process.env.LEADGEN_ADMIN === "1";
}

/** Opens the default local store. Throws when the queue is not available here. */
export function openStore(): LeadStore {
  if (!queueAvailable()) throw new Error("The letter queue runs on Basem's computer, not on this host.");
  return new LeadStore();
}
