/**
 * Automatic address collection from an installer's OWN website (owner
 * decision, 10 Dec 2026, "Build it as described").
 *
 * This is address-harvesting software (Spam Act 2003 s4). Using it is lawful
 * only because of s22(2): "Subsection (1) does not apply in relation to the use
 * of address-harvesting software or a harvested-address list, if the use was
 * not in connection with sending commercial electronic messages in
 * contravention of section 16." So every address it accepts must carry inferred
 * consent under Sch 2 cl 4(2)(a)-(g), and it fails closed: any doubt skips the
 * business. Nothing is ever queued for a person to decide.
 *
 * - Only the lead's own site: the host Places gave (`websiteUri`, already
 *   checked to be the business's own site), same host only, at most
 *   MAX_PAGES pages. Never a directory, social site or third-party host.
 * - No guessing, no SMTP verification, no outside scraper.
 * - Evidence for each accepted address goes to the CRM (ContactEvidence) before
 *   it can be used; never into the repository. docs/growth/law-check.md.
 */
import { createHash } from "node:crypto";
import { defaultDeps, safeGet, type FetchDeps } from "./fetchSafe";
import { decodeEntities, findTradeWord, refusalPhrase, visibleText } from "./signals";
import type { ContactEvidence, Lead } from "./types";

export const COLLECTOR_VERSION = "collect.v1";
export const MAX_PAGES = 4;

/** Role local parts that reach the business's enquiries or sales function: cl 4(2)(a)(vii). Preference order. */
export const ROLE_LOCALS = ["info", "enquiries", "inquiries", "enquiry", "sales", "hello", "contact", "quotes", "office", "admin", "service", "bookings"] as const;

/** Addresses never used: not the enquiries or sales function, so a website pitch is not relevant to them (cl 4(2)(g)), or not for people at all. */
const SKIP_LOCAL = /^(?:accounts?|accounting|billing|invoices?|payroll|finance|jobs?|careers?|recruitment|hr|privacy|legal|compliance|no-?reply|do-?not-?reply|donotreply|bounces?|mailer-daemon|postmaster|abuse|hostmaster|webmaster|unsubscribe)$/i;

/** Free-mail domains: a sole trader's own published address may be on one (cl 4(2)(a)(v)). */
const FREE_MAIL = new Set(["gmail.com", "googlemail.com", "outlook.com", "outlook.com.au", "hotmail.com", "hotmail.com.au", "live.com", "live.com.au", "msn.com", "yahoo.com", "yahoo.com.au", "icloud.com", "me.com", "bigpond.com", "bigpond.net.au", "bigpond.com.au", "optusnet.com.au", "iinet.net.au", "internode.on.net", "tpg.com.au", "westnet.com.au", "aussiebb.com.au", "protonmail.com", "proton.me"]);

const LINK_WORDS = /contact|enquir|inquir|get[\s-]?in[\s-]?touch|quote|about/i;
const EMAIL_IN_TEXT = /(?<![a-z0-9._%+-])[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?![a-z0-9-])/gi;

export interface PageRecord {
  url: string;
  fetchedAt: string;
  sha256: string;
}

export type CollectOutcome =
  | { ok: true; evidence: ContactEvidence; pages: PageRecord[] }
  | { ok: false; skip: string; pages: PageRecord[]; refusal?: string };

const bareHost = (u: string) => new URL(u).hostname.toLowerCase().replace(/^www\./, "");

/** Same site: the bare host matches (www or not). Subdomains and other hosts do not count. */
function sameSite(url: string, host: string): boolean {
  try {
    const u = new URL(url);
    return (u.protocol === "https:" || u.protocol === "http:") && bareHost(url) === host;
  } catch {
    return false;
  }
}

/** Up to `max` same-site links whose href or link text says contact, enquiries, quote or about. */
export function candidateLinks(html: string, base: string, host: string, max: number): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const href = m[1].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i);
    const raw = href?.[1] ?? href?.[2] ?? href?.[3];
    if (!raw || /^(?:mailto|tel|javascript):/i.test(raw) || raw.startsWith("#")) continue;
    const text = visibleText(m[2]);
    if (!LINK_WORDS.test(raw) && !LINK_WORDS.test(text)) continue;
    let abs: string;
    try {
      const u = new URL(decodeEntities(raw), base);
      u.hash = "";
      abs = u.toString();
    } catch {
      continue;
    }
    if (!sameSite(abs, host) || out.includes(abs) || abs === base) continue;
    out.push(abs);
    if (out.length >= max) break;
  }
  return out;
}

/** Addresses published on a page: mailto: links and visible text. Lower-cased, de-duplicated. */
export function publishedAddresses(html: string): string[] {
  const found = new Set<string>();
  for (const m of decodeEntities(html).matchAll(/mailto:([^"'?\s>]+)/gi)) {
    const a = decodeURIComponent(m[1]).trim().toLowerCase();
    if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(a)) found.add(a);
  }
  for (const m of visibleText(html).matchAll(EMAIL_IN_TEXT)) found.add(m[0].toLowerCase().replace(/\.+$/, ""));
  return [...found];
}

/** About 200 characters of the page's visible text around the address (or around its mailto: link). */
export function snippetAround(html: string, email: string): string {
  const text = visibleText(html);
  const i = text.toLowerCase().indexOf(email);
  if (i >= 0) return text.slice(Math.max(0, i - 90), i + email.length + 90).trim();
  const raw = decodeEntities(html);
  const j = raw.toLowerCase().indexOf(`mailto:${email}`);
  return j >= 0 ? visibleText(raw.slice(Math.max(0, j - 300), j + 300)).slice(0, 200) : "";
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/**
 * Picks the address to use, or says why none. Rules, in order:
 *   1. a role address on the site's own domain (ROLE_LOCALS, in preference order);
 *   2. otherwise the only address published on the pages fetched, on the own
 *      domain or a free-mail domain (a sole trader's published contact);
 *   3. otherwise skip (named staff only, several addresses, other domains).
 */
export function chooseAddress(all: string[], host: string): { email: string; basis: ContactEvidence["basis"]; rule: string } | { skip: string } {
  const usable = all.filter((a) => !SKIP_LOCAL.test(a.split("@")[0]));
  const own = usable.filter((a) => a.split("@")[1] === host);
  for (const role of ROLE_LOCALS) {
    const hit = own.find((a) => a.split("@")[0] === role);
    if (hit) return { email: hit, basis: "role", rule: `role address on own domain (${role}@)` };
  }
  if (all.length === 1 && usable.length === 1) {
    const [a] = usable;
    const domain = a.split("@")[1];
    if (domain === host) return { email: a, basis: "sole", rule: "only address published on the site (own domain)" };
    if (FREE_MAIL.has(domain)) return { email: a, basis: "sole", rule: "only address published on the site (free-mail)" };
    return { skip: `the only address is on another domain (${domain})` };
  }
  if (!all.length) return { skip: "no email address published on the pages checked" };
  if (!usable.length) return { skip: "only accounts, jobs, privacy or no-reply addresses published" };
  return { skip: `${all.length} addresses published and none is a role address on ${host}` };
}

/**
 * Fetches up to MAX_PAGES pages of the lead's own site and returns the address
 * to use with its evidence, or the reason to skip. No network beyond those
 * pages; no write. The caller stores the evidence (CRM first) before use.
 */
export async function collectAddress(lead: Lead, deps: FetchDeps = defaultDeps, now: () => Date = () => new Date()): Promise<CollectOutcome> {
  const pages: PageRecord[] = [];
  if (lead.site.status !== "own" || !lead.site.finalUrl) return { ok: false, skip: `no own website (${lead.site.status})`, pages };
  const home = lead.site.finalUrl;
  const host = bareHost(home);

  // Every hop, redirects included, is refused before connecting unless it is the lead's own host.
  const ownOnly: FetchDeps = {
    resolve: async (h) => {
      if (h.toLowerCase().replace(/^www\./, "") !== host) throw new Error(`refused: ${h} is not the lead's own site`);
      return deps.resolve(h);
    },
    fetch: ((input: string | URL | Request, init?: RequestInit) => {
      const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      if (u.hostname.toLowerCase().replace(/^www\./, "") !== host) return Promise.reject(new Error(`refused: ${u.hostname} is not the lead's own site`));
      return deps.fetch(input, init);
    }) as typeof fetch,
  };
  const fetched: { url: string; html: string; fetchedAt: string }[] = [];
  const get = async (url: string) => {
    if (!sameSite(url, host) || fetched.length >= MAX_PAGES) return undefined;
    try {
      const page = await safeGet(url, ownOnly);
      // A redirect off the site ends it: never read a third-party page.
      if (page.status >= 400 || !sameSite(page.finalUrl, host)) return undefined;
      const rec = { url: page.finalUrl, html: page.html, fetchedAt: now().toISOString() };
      if (fetched.some((f) => f.url === rec.url)) return undefined;
      fetched.push(rec);
      pages.push({ url: rec.url, fetchedAt: rec.fetchedAt, sha256: sha256(rec.html) });
      return rec;
    } catch {
      return undefined;
    }
  };

  const first = await get(home);
  if (!first) return { ok: false, skip: "home page did not load (or redirected off the site)", pages };
  for (const link of candidateLinks(first.html, first.url, host, MAX_PAGES - 1)) await get(link);

  // cl 4(2)(d): any "no unsolicited messages" statement anywhere we read skips the business.
  for (const f of fetched) {
    const phrase = refusalPhrase(f.html);
    if (phrase) return { ok: false, skip: `refusal statement on ${f.url}`, refusal: phrase, pages };
  }

  // cl 4(2)(e)-(g): only installers in the ICP trades, so the website finding is relevant to them.
  if (!fetched.some((f) => findTradeWord(visibleText(f.html), lead.trade))) return { ok: false, skip: `no ${lead.trade} trade words on the pages checked`, pages };

  const all = [...new Set(fetched.flatMap((f) => publishedAddresses(f.html)))];
  const choice = chooseAddress(all, host);
  if ("skip" in choice) return { ok: false, skip: choice.skip, pages };

  const source = fetched.find((f) => publishedAddresses(f.html).includes(choice.email))!;
  const at = source.fetchedAt;
  return {
    ok: true,
    pages,
    evidence: {
      leadId: lead.id,
      email: choice.email,
      basis: choice.basis,
      pageUrl: source.url,
      seenAt: at,
      noRefusalStatement: true,
      pageCheck: { fetchedAt: at, addressShown: true, refusalPhrase: null },
      by: COLLECTOR_VERSION,
      auto: { rule: choice.rule, snippet: snippetAround(source.html, choice.email), pageSha256: sha256(source.html), pagesScanned: pages, refusalScan: "none", collector: COLLECTOR_VERSION },
    },
  };
}
