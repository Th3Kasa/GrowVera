/**
 * The sender of letters and marketing email (server-side only: never imported
 * by the website, so the legal name stays off every page but /terms).
 */
import { LEGAL_PARTY_NAME } from "./legalParty";
import { SITE } from "./site";

/** Reads an env var where `process` may not exist (browser bundles). */
function envValue(name: string): string {
  return typeof process !== "undefined" ? (process.env?.[name] ?? "").trim() : "";
}

/**
 * Who is writing, for letters and marketing email (Spam Act 2003: accurate
 * sender identification). The draft linter (`npm run outreach:lint`) requires
 * an exact match for every field set here.
 *
 * The phone number and postal address are NEVER in this public repository, in
 * logs or on the website: they are read at send time from SENDER_PHONE and
 * SENDER_POSTAL_ADDRESS (GitHub Actions secrets, or a local .env). Nothing is
 * sent without the phone (`senderProblems`). The postal address is optional
 * (owner decision, 11 Dec 2026): s17 asks for the sender's identity and an
 * accurate way to contact them, which the name, ABN, phone and reply address
 * give. When set, it is checked and printed like the rest. The public log masks both.
 */
export const SENDER: Readonly<{ abn: string; email: string; legalName: string; phone: string; postalAddress: string }> = {
  abn: SITE.abn,
  email: SITE.email,
  // The sole trader who holds the ABN (src/lib/legalParty.ts). It appears in each email's sender block,
  // as the Spam Act requires; on the website it stays on /terms only (owner decision, 11 Dec 2026).
  legalName: LEGAL_PARTY_NAME,
  get phone() {
    return envValue("SENDER_PHONE");
  },
  get postalAddress() {
    return envValue("SENDER_POSTAL_ADDRESS");
  },
};

/** Why the sender block cannot be sent yet; empty when it can. Names the setting, never its value. The postal address is optional. */
export function senderProblems(sender: { legalName: string; phone: string; postalAddress: string } = SENDER): string[] {
  const problems: string[] = [];
  if (!sender.legalName) problems.push("the sender's legal name is not set");
  const digits = sender.phone.replace(/\D/g, "");
  if (!sender.phone) problems.push("SENDER_PHONE is not set");
  else if (!/^(?:0[2378]\d{8}|04\d{8}|1[38]00\d{6}|13\d{4}|61[2378]\d{8}|614\d{8})$/.test(digits)) problems.push("SENDER_PHONE is not an Australian phone number");
  // Optional; when set it must be a real address with a state and postcode.
  if (sender.postalAddress && !/\b(?:NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b[\s,]*\d{4}\b/.test(sender.postalAddress)) problems.push("SENDER_POSTAL_ADDRESS needs a state and postcode (e.g. \"PO Box 1, Sydney NSW 2001\")");
  return problems;
}
