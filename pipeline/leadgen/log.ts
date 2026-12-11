/**
 * Public logs. The repository is public, so GitHub Actions logs are too: no
 * email address, name, business name, website, URL or page text of a prospect
 * may reach one. On Actions (GITHUB_ACTIONS=true, or LEADGEN_PUBLIC_LOG=1)
 * every console line from the lead system goes through `redact`: counts,
 * statuses and opaque ids (lg-…, queue keys, lead codes) pass; addresses,
 * URLs, domains, phone numbers, PO boxes, the known names of leads and the
 * sender's own phone and postal address (SENDER_PHONE, SENDER_POSTAL_ADDRESS)
 * are masked. The daily summary,
 * which does name businesses, goes by email only.
 */

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const URL_RE = /\b(?:[a-z][a-z0-9+.-]*:\/\/|www\.)[^\s"'<>)\]]+/gi;
/** Any dotted host with a 2-24 letter final label (.solar, .energy, .com.au…): over-masking a public log is fine. */
const DOMAIN = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}\b/gi;
/** Quoted text (refusal phrases, page snippets) is never logged. */
const QUOTED = /"[^"\n]{1,300}"|“[^”\n]{1,300}”/g;

/** Australian phone numbers in any spacing (0x xxxx xxxx, 04xx, +61, 1300/1800, 13xx xx). */
const AU_PHONE = /(?<![\w])(?:\+?61[\s-]?\(?0?\)?[2-478]|\(?0[2-478]\)?)(?:[\s-]?\d){8}(?!\d)|(?<![\w])1[38]00(?:[\s-]?\d){6}(?!\d)|(?<![\w])13(?:[\s-]?\d){4}(?!\d)/g;
/** PO Box and Locked Bag lines. */
const PO_BOX = /\b(?:P\.?\s?O\.?\s?Box|GPO\s+Box|Locked\s+Bag)\s*\d+[^\n]{0,80}/gi;

/** The sender's phone and postal address (secrets): masked wherever they appear, in any spacing. */
function senderSecrets(env: NodeJS.ProcessEnv = process.env): RegExp[] {
  const out: RegExp[] = [];
  const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const phoneDigits = (env.SENDER_PHONE ?? "").replace(/\D/g, "");
  if (phoneDigits.length >= 6) {
    const local = phoneDigits.replace(/^61/, "0");
    for (const d of new Set([phoneDigits, local, local.replace(/^0/, "")])) out.push(new RegExp(d.split("").join("[\\s().+-]*"), "g"));
  }
  const address = (env.SENDER_POSTAL_ADDRESS ?? "").trim();
  if (address.length >= 4) {
    out.push(new RegExp(esc(address).replace(/\s+/g, "\\s+"), "gi"));
    // Each comma-separated part long enough to identify the address (street, suburb line).
    for (const part of address.split(/,/).map((p) => p.trim()).filter((p) => p.length >= 6)) out.push(new RegExp(esc(part).replace(/\s+/g, "\\s+"), "gi"));
  }
  return out;
}

export function redact(text: string, names: Iterable<string> = [], env: NodeJS.ProcessEnv = process.env): string {
  let out = text;
  for (const re of senderSecrets(env)) out = out.replace(re, "[sender]");
  out = out.replace(URL_RE, "[url]").replace(EMAIL, "[email]").replace(DOMAIN, "[domain]").replace(QUOTED, "[text]").replace(PO_BOX, "[address]").replace(AU_PHONE, "[phone]");
  for (const n of names) {
    const name = n.trim();
    if (name.length < 3) continue;
    out = out.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "[name]");
  }
  return out;
}

export function publicLogs(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.GITHUB_ACTIONS === "true" || env.LEADGEN_PUBLIC_LOG === "1";
}

/**
 * Routes console.log, info, warn and error through `redact`. `names` is read at
 * each call, so names loaded later (the CRM store) are covered too. Returns a
 * function that restores the console.
 */
export function installRedactingConsole(names: () => Iterable<string> = () => []): () => void {
  const original = { log: console.log, info: console.info, warn: console.warn, error: console.error };
  const wrap =
    (fn: (...a: unknown[]) => void) =>
    (...args: unknown[]) =>
      fn(redact(args.map((a) => (a instanceof Error ? `${a.name}: ${a.message}` : typeof a === "string" ? a : JSON.stringify(a))).join(" "), names()));
  console.log = wrap(original.log);
  console.info = wrap(original.info);
  console.warn = wrap(original.warn);
  console.error = wrap(original.error);
  return () => Object.assign(console, original);
}
