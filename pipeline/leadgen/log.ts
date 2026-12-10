/**
 * Public logs. The repository is public, so GitHub Actions logs are too: no
 * email address, name, business name, website, URL or page text of a prospect
 * may reach one. On Actions (GITHUB_ACTIONS=true, or LEADGEN_PUBLIC_LOG=1)
 * every console line from the lead system goes through `redact`: counts,
 * statuses and opaque ids (lg-…, queue keys, lead codes) pass; addresses,
 * URLs, domains and the known names of leads are masked. The daily summary,
 * which does name businesses, goes by email only.
 */

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const URL_RE = /\b(?:[a-z][a-z0-9+.-]*:\/\/|www\.)[^\s"'<>)\]]+/gi;
/** Any dotted host with a 2-24 letter final label (.solar, .energy, .com.au…): over-masking a public log is fine. */
const DOMAIN = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}\b/gi;
/** Quoted text (refusal phrases, page snippets) is never logged. */
const QUOTED = /"[^"\n]{1,300}"|“[^”\n]{1,300}”/g;

export function redact(text: string, names: Iterable<string> = []): string {
  let out = text.replace(URL_RE, "[url]").replace(EMAIL, "[email]").replace(DOMAIN, "[domain]").replace(QUOTED, "[text]");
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
