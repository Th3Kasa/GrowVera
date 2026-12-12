/**
 * Pre-send linter for outreach drafts (letters, consented emails, follow-ups,
 * partner emails and call cards). The CLI is scripts/outreach-lint.ts
 * (`npm run outreach:lint -- <folder-or-files>`); the draft format and the
 * rules are documented in ops/drafts/README.md.
 *
 * Business rules (owner decisions 11 Nov 2026, Australia): no cold email.
 * First contact is a posted letter or a Do-Not-Call-washed permission call;
 * email only after express consent. Every commercial email identifies the
 * sender and carries a working unsubscribe (Spam Act 2003). Banned claims come
 * from src/lib/claims.ts, the same guard the site copy uses.
 *
 * Pure apart from the optional CRM checks, which are read-only and injected so
 * tests can fake them.
 */
import { findBannedClaims } from "./claims";
import { SENDER } from "./sender";
import { unfilledPlaceholders, UNSUBSCRIBE_TOKEN } from "./clientMail";

export const KINDS = ["letter", "email", "followup", "partner", "callcard", "cold"] as const;
export type DraftKind = (typeof KINDS)[number];
/** Kinds sent by email: consent, suppression, sender block and unsubscribe apply. */
export const EMAIL_KINDS: ReadonlySet<DraftKind> = new Set(["email", "followup", "partner", "cold"]);
const SENDER_BLOCK_KINDS: ReadonlySet<DraftKind> = new Set(["letter", "email", "followup", "partner", "cold"]);
const SHORT_KINDS: ReadonlySet<DraftKind> = new Set(["email", "followup", "cold"]);
const FINDING_KINDS: ReadonlySet<DraftKind> = new Set(["letter", "email", "followup", "callcard", "cold"]);
/**
 * "cold": first contact by email under INFERRED consent (owner decision 10 Dec
 * 2026; Spam Act 2003 Sch 2 cl 4(2)). See docs/growth/law-check.md. The address
 * was copied by hand from the installer's own site, and the email must say so
 * (APP 5). It must never claim they asked for it. step 0 = first email,
 * 1 = day +3, 2 = day +8, then no more.
 */

export const MAX_EMAIL_WORDS = 130;
/** A finding must be under this many days old on the day the batch is linted. */
export const MAX_FINDING_AGE_DAYS = 14;
/** ACMA: a Do Not Call Register wash result can be relied on for 30 days. */
export const MAX_DNC_WASH_AGE_DAYS = 30;
export const MAX_FOLLOWUP_STEP = 2;

/**
 * Sample sender values used by ops/drafts/examples/ and the test fixtures. They
 * are fictional (02 5550 xxxx is an ACMA number range reserved for fiction) and
 * fail anywhere else, so a draft copied from an example cannot go out with them.
 */
export const EXAMPLE_SENDER = {
  name: "Sam Citizen",
  legalName: "Sam Citizen",
  phone: "02 5550 1234",
  postalAddress: "PO Box 1234, Sydney NSW 2001",
};
// Dry-run batches from `npm run leads -- dry-run` use the sample sender and carry a
// "DRY RUN - DO NOT POST" watermark on every printed page.
const EXAMPLE_DIRS = [/(^|[\\/])ops[\\/]drafts[\\/](?:site-)?examples[\\/]/, /(^|[\\/])scripts[\\/]fixtures[\\/]outreach-lint[\\/]/, /(^|[\\/])\.leadgen[\\/]dry-run[\\/]/];

export const KNOWN_KEYS = new Set(["kind", "template", "to", "leadId", "findingDate", "findingType", "subject", "step", "dncWashedAt"]);
/**
 * What the quoted finding is. "ai" (default): a cell run of AI answers, which
 * needs the "snapshot, not a ranking" caveat. "site": a dated check of the
 * installer's own website (pipeline/leadgen), which needs "checked on <date>"
 * and "snapshot" (a site can change the next day) but is not a ranking of anyone.
 */
export const FINDING_TYPES = ["ai", "site"] as const;

export type RuleId =
  | "front-matter"
  | "placeholder"
  | "sender-block"
  | "opt-out"
  | "unsubscribe-link"
  | "template-versions"
  | "banned-claim"
  | "stale-finding"
  | "word-count"
  | "links"
  | "email-opening"
  | "letter-date"
  | "caveat"
  | "followup-step"
  | "cold-source"
  | "cold-opening"
  | "subject"
  | "dnc-wash"
  | "consent"
  | "suppression"
  | "crm";

export interface Finding {
  rule: RuleId;
  message: string;
}

export interface Draft {
  path: string;
  raw: string;
}

export interface ParsedDraft {
  path: string;
  meta: Record<string, string>;
  body: string;
  kind?: DraftKind;
}

export interface FileReport {
  path: string;
  kind?: DraftKind;
  template?: string;
  failures: Finding[];
  warnings: string[];
}

export interface BatchReport {
  files: FileReport[];
  /** Failures that belong to the batch, not one file (e.g. two template versions). */
  batch: Finding[];
  warnings: string[];
  ok: boolean;
}

/** Read-only CRM lookups used with --crm. */
export interface CrmChecks {
  configured(): boolean;
  /** true = no ConsentMarketing on the Leads row (see src/lib/clientMail.ts marketingBlocked). */
  marketingBlocked(email: string): Promise<boolean>;
  isSuppressed(email: string): Promise<boolean>;
  /** The Leads row's Email for a LeadId: undefined = no such lead, "" = lead without email. */
  leadEmail(leadId: string): Promise<string | undefined>;
}

export interface LintOptions {
  /** "Today" in YYYY-MM-DD (defaults to the date in Sydney). */
  today?: string;
  crm?: CrmChecks;
  publicEnginesRaw?: string;
}

// ---------- parsing

export function parseDraft(draft: Draft): ParsedDraft | { path: string; error: string } {
  const text = draft.raw.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { path: draft.path, error: "no front-matter: the file must start with a --- block (kind, template, ...)" };
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^\s*([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.*?)\s*$/);
    if (!kv) return { path: draft.path, error: `front-matter line is not "key: value": ${JSON.stringify(line)}` };
    meta[kv[1]] = kv[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  const kind = (KINDS as readonly string[]).includes(meta.kind) ? (meta.kind as DraftKind) : undefined;
  return { path: draft.path, meta, body: m[2], kind };
}

// ---------- helpers

const digits = (s: string) => s.replace(/\D/g, "");
const squash = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
const HAS_DATE = new RegExp(String.raw`\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:${MONTHS})\b|\b(?:${MONTHS})\s+\d{1,2}(?:st|nd|rd|th)?\b|\b\d{1,2}/\d{1,2}/\d{2,4}\b`, "i");

export function sydneyToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function dayNumber(iso: string): number | null {
  if (!ISO_DATE.test(iso)) return null;
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== iso) return null;
  return Math.round(t / 86_400_000);
}

/** Sender block lines: "Label: value", tolerant of list markers and bold. */
const SENDER_LABELS: Record<string, string> = {
  name: "name",
  "legal name": "legalName",
  abn: "abn",
  phone: "phone",
  email: "email",
  "postal address": "postalAddress",
};
const SENDER_LINE = /^\s*(?:[-*+]\s+)?[*_]*\s*(name|legal name|abn|phone|email|postal address)\s*[*_]*\s*:\s*[*_]*\s*(.*?)\s*[*_]*\s*$/i;

export function senderBlock(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of body.split("\n")) {
    const m = line.match(SENDER_LINE);
    if (m && !(SENDER_LABELS[m[1].toLowerCase()] in out)) out[SENDER_LABELS[m[1].toLowerCase()]] = m[2];
  }
  return out;
}

const isTableLine = (line: string) => /^\s*\|/.test(line);

/** Words in an email, excluding the findings table, the sender block and the unsubscribe line. */
export function emailWordCount(body: string): number {
  return body
    .split("\n")
    .filter((line) => !isTableLine(line) && !SENDER_LINE.test(line))
    .join("\n")
    .split(UNSUBSCRIBE_TOKEN)
    .join(" ")
    .replace(/^\s*unsubscribe\s*:\s*$/gim, " ")
    .replace(/^\s*(?:—|--|-{3,})\s*$/gm, " ")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

/** Links a reader could click: URLs and bare web addresses (email addresses and the unsubscribe token excluded). */
export function linksIn(body: string): string[] {
  const text = body
    .replace(/\[([^\]\n]*)\]\(([^)\s]+)\)/g, " $2 ")
    .split(UNSUBSCRIBE_TOKEN)
    .join(" ")
    .replace(/[^\s<>()]+@[^\s<>()]+/g, " ");
  const url = /\b(?:https?:\/\/|www\.)[^\s<>()|]+|\b(?:[a-z0-9-]+\.)+(?:com\.au|net\.au|org\.au|gov\.au|com|net|org|io|au)(?:\/[^\s<>()|]*)?/gi;
  return [...text.matchAll(url)].map((m) => m[0].replace(/[.,;:!?]+$/, ""));
}

const OPT_OUT = {
  letter: /don'?t want mail from (?:me|us)\? tell (?:me|us) and (?:i|we) won'?t write again\.?/,
  email: /reply stop and (?:i'll|i will|we'll|we will) remove you within 2 business days\.?/,
  /** Cold sequence v2 (ops/drafts/sequence-v2.md): reply "no", honoured the same day by the sender (replies.ts). */
  cold: /reply ["'“”‘’]?no["'“”‘’]? and (?:i'll|i will) stop emailing you/,
};

/** Templates written to the v2 cold sequence rules: short lowercase subjects, numbered breakup in step 2. */
export const COLD_V2 = /^site-cold\.v[2-9]\b/;

// ---------- rules

function checkFile(p: ParsedDraft, opts: Required<Pick<LintOptions, "today">> & LintOptions): FileReport {
  const failures: Finding[] = [];
  const warnings: string[] = [];
  const fail = (rule: RuleId, message: string) => failures.push({ rule, message });
  const { meta, body, kind } = p;
  const report: FileReport = { path: p.path, kind, template: meta.template, failures, warnings };

  // front-matter
  for (const key of Object.keys(meta)) if (!KNOWN_KEYS.has(key)) warnings.push(`unknown front-matter key "${key}" (ignored)`);
  if (!kind) {
    fail("front-matter", meta.kind ? `kind "${meta.kind}" is not one of ${KINDS.join(", ")}` : `missing "kind:" (one of ${KINDS.join(", ")})`);
    return report;
  }
  if (!meta.template) fail("front-matter", 'missing "template:" (the template version this draft was written to)');
  else if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(meta.template)) fail("front-matter", `template "${meta.template}" must be a short id (letters, digits, . _ -)`);
  if (EMAIL_KINDS.has(kind)) {
    if (!meta.to) fail("front-matter", `missing "to:" (every ${kind} needs its recipient, so consent and suppression can be checked)`);
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(meta.to)) fail("front-matter", `"to: ${meta.to}" is not an email address`);
  }
  if (meta.findingType && !(FINDING_TYPES as readonly string[]).includes(meta.findingType)) fail("front-matter", `findingType "${meta.findingType}" must be one of ${FINDING_TYPES.join(", ")}`);
  if (SHORT_KINDS.has(kind) && !meta.subject) fail("front-matter", `missing "subject:" (it must refer to the call or form where they asked for this)`);

  // placeholders (front-matter values and body)
  const lines = body.split("\n");
  const everything = `${Object.values(meta).join("\n")}\n${body}`;
  const left = unfilledPlaceholders(everything);
  for (const ph of left) fail("placeholder", `unfilled placeholder ${ph}`);
  if (!EMAIL_KINDS.has(kind) && body.includes(UNSUBSCRIBE_TOKEN)) fail("placeholder", `${UNSUBSCRIBE_TOKEN} is only for email kinds; a ${kind} has no unsubscribe link`);
  for (const m of everything.matchAll(/\b(?:TODO|TBC|TBD|XXX+|lorem ipsum)\b|[?&]c=CODE\b/gi)) fail("placeholder", `unfilled placeholder "${m[0]}"`);

  // sender block
  const sender = senderBlock(body);
  const abnHere = [...body.matchAll(/\bABN\b[\s:*_]*([0-9][0-9 ]{9,16}[0-9])/gi)].map((m) => digits(m[1]));
  const needBlock = SENDER_BLOCK_KINDS.has(kind);
  if (!abnHere.length) fail("sender-block", `missing ABN (expected "ABN: ${SENDER.abn}")`);
  for (const abn of abnHere) if (abn !== digits(SENDER.abn)) fail("sender-block", `ABN ${abn} does not match GrowVera's ABN ${SENDER.abn} (src/lib/site.ts LEGAL_IDENTITY)`);
  if (needBlock) {
    const exampleOk = EXAMPLE_DIRS.some((re) => re.test(p.path));
    const need: [string, string][] = [
      ["name", "Name"],
      ["legalName", "Legal name"],
      ["phone", "Phone"],
    ];
    if (kind === "letter") need.push(["email", "Email"]);
    // The postal address is optional (owner decision, 11 Dec 2026; s17 needs identity and a way to
    // make contact, which the lines above give). If the block has one, it is checked like the rest;
    // if the sender has one recorded, the block must carry it.
    if (sender.postalAddress !== undefined || SENDER.postalAddress) need.push(["postalAddress", "Postal address"]);
    for (const [key, label] of need) {
      const value = sender[key];
      if (!value || unfilledPlaceholders(value).length) {
        fail("sender-block", `sender block is missing "${label}: ..."`);
        continue;
      }
      if (key === "phone" && !/^(?:0[2378]\d{8}|04\d{8}|1[38]00\d{6}|13\d{4}|61[2378]\d{8}|614\d{8})$/.test(digits(value))) fail("sender-block", `phone "${value}" is not an Australian phone number`);
      if (key === "postalAddress" && !/\b(?:NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b[\s,]*\d{4}\b/.test(value)) fail("sender-block", `postal address "${value}" needs a state and postcode (e.g. "PO Box 1, Sydney NSW 2001")`);
      if (key === "email" && !/^[^@\s]+@growvera\.com\.au$/i.test(value)) fail("sender-block", `sender email "${value}" must be a growvera.com.au address`);
      if (key === "name" || key === "legalName" || key === "phone" || key === "postalAddress") {
        const sample = EXAMPLE_SENDER[key as keyof typeof EXAMPLE_SENDER];
        if (!exampleOk && squash(value) === squash(sample)) fail("sender-block", `"${label}: ${value}" is the sample value from the examples; use the real one`);
      }
      const recorded = (SENDER as Record<string, string>)[key];
      if (recorded && !exampleOk) {
        const same = key === "phone" ? digits(value) === digits(recorded) : squash(value) === squash(recorded);
        if (!same) fail("sender-block", `"${label}: ${value}" does not match the recorded sender ${key === "legalName" ? "legal name" : key} (value not shown)`);
      }
    }
  }

  // opt-out + unsubscribe link
  const flat = squash(body);
  if (kind === "letter" && !OPT_OUT.letter.test(flat)) fail("opt-out", `missing the opt-out line "Don't want mail from me? Tell me and I won't write again."`);
  if (EMAIL_KINDS.has(kind)) {
    if (!OPT_OUT.email.test(flat) && !(kind === "cold" && OPT_OUT.cold.test(flat))) {
      fail("opt-out", kind === "cold" ? `missing the opt-out line "Reply \"no\" and I'll stop emailing you, or unsubscribe: ${UNSUBSCRIBE_TOKEN}"` : `missing the opt-out line "Reply STOP and I'll remove you within 2 business days."`);
    }
    const n = body.split(UNSUBSCRIBE_TOKEN).length - 1;
    if (n === 0) fail("unsubscribe-link", `missing ${UNSUBSCRIBE_TOKEN} (the sender fills in the signed unsubscribe link)`);
    if (n > 1) fail("unsubscribe-link", `${UNSUBSCRIBE_TOKEN} appears ${n} times; use it once`);
  }

  // banned claims (same guard as the site copy)
  // The sender block must carry the legal name (Spam Act s17); the site's claims gate bans it in page copy only.
  // The block's own lines are checked above, against the recorded sender.
  const claimText = body.split("\n").filter((l) => !SENDER_LINE.test(l)).join("\n");
  for (const hit of findBannedClaims(`${meta.subject ?? ""}\n${claimText}`, { publicEnginesRaw: opts.publicEnginesRaw })) {
    fail("banned-claim", `[${hit.rule}] "${hit.match}" in "…${hit.context}…"`);
  }

  // dates
  const today = dayNumber(opts.today)!;
  if (FINDING_KINDS.has(kind) || meta.findingDate) {
    const d = meta.findingDate ? dayNumber(meta.findingDate) : null;
    if (!meta.findingDate) fail("stale-finding", `missing "findingDate:" (YYYY-MM-DD of the audit run the draft quotes)`);
    else if (d === null) fail("stale-finding", `findingDate "${meta.findingDate}" is not a YYYY-MM-DD date`);
    else if (d > today) fail("stale-finding", `findingDate ${meta.findingDate} is in the future (today ${opts.today})`);
    else if (today - d >= MAX_FINDING_AGE_DAYS) fail("stale-finding", `finding is ${today - d} days old (${meta.findingDate}); it must be under ${MAX_FINDING_AGE_DAYS} days old. Re-run the check`);
  }
  if (kind === "callcard") {
    const d = meta.dncWashedAt ? dayNumber(meta.dncWashedAt) : null;
    if (!meta.dncWashedAt) fail("dnc-wash", `missing "dncWashedAt:" (YYYY-MM-DD the number was washed against the Do Not Call Register)`);
    else if (d === null) fail("dnc-wash", `dncWashedAt "${meta.dncWashedAt}" is not a YYYY-MM-DD date`);
    else if (d > today) fail("dnc-wash", `dncWashedAt ${meta.dncWashedAt} is in the future`);
    else if (today - d > MAX_DNC_WASH_AGE_DAYS) fail("dnc-wash", `Do Not Call wash is ${today - d} days old; a wash result holds for ${MAX_DNC_WASH_AGE_DAYS} days. Wash again`);
  }

  // shape per kind
  const firstLines = lines.map((l) => l.trim()).filter((l) => l && !/^#+\s*$/.test(l));
  if (kind === "letter") {
    const headline = (firstLines[0] ?? "").replace(/^#+\s*/, "");
    if (!HAS_DATE.test(headline)) fail("letter-date", `the first line must be a dated headline (e.g. "12 November 2026: what AI assistants said about plumbers in Cronulla"); got ${JSON.stringify(headline.slice(0, 80))}`);
    if (meta.findingType === "site") {
      if (!/snapshot/i.test(body) || !/\bchecked on\b/i.test(body)) fail("caveat", `missing the site-check caveat: say when it was "checked on" and that it is a snapshot of that day (sites change)`);
    } else if (!/snapshot/i.test(body) || !/not a ranking/i.test(body)) fail("caveat", `missing the method caveat: answers change between runs; this is a snapshot, not a ranking`);
  }
  if (kind === "email") {
    const opening = firstLines.find((l) => !/^(?:hi|hello|g'?day|dear)\b[^.!?]{0,40},?$/i.test(l.replace(/[’]/g, "'"))) ?? "";
    if (!/^you asked me to send this when (?:we spoke|you (?:filled in|used|sent) (?:the|our) (?:form|check form)|you replied)\b/i.test(opening.replace(/[’]/g, "'"))) {
      fail("email-opening", `line 1 must be "You asked me to send this when we spoke on <date>." (or "when you filled in the form on <date>."); got ${JSON.stringify(opening.slice(0, 80))}`);
    } else if (!HAS_DATE.test(opening)) fail("email-opening", `line 1 must give the date they asked (e.g. "on 11 November")`);
  }
  if (kind === "cold") {
    if (!/\bI found this (?:email )?address on your website(?:'s|’s)? [^.\n]{0,40}page on [^.\n]*\d{4}\b/i.test(body.replace(/[’]/g, "'"))) {
      fail("cold-source", `missing the source line: "I found this address on your website's contact page on <date>." (Spam Act Sch 2 cl 4(2)(b); APP 5)`);
    }
    if (/\byou asked\b|\bas requested\b|\byou requested\b|\bfollowing your (?:enquiry|request)\b/i.test(body)) fail("cold-opening", "a cold email must not say or imply they asked for it");
    if (meta.findingType !== "site") fail("front-matter", 'a cold email quotes a site finding: add "findingType: site"');
    if (meta.template && COLD_V2.test(meta.template)) {
      const subject = (meta.subject ?? "").trim();
      const words = subject.split(/\s+/).filter(Boolean).length;
      if (words < 2 || words > 4) fail("subject", `subject "${subject}" has ${words} words; v2 subjects are 2-4 words`);
      if (subject !== subject.toLowerCase()) fail("subject", `subject "${subject}" must be lowercase`);
      if (/^(?:re|fwd?|aw)\s*:/i.test(subject)) fail("subject", `subject "${subject}" must not pretend to be a reply or forward`);
      if (meta.step === "2" && !/^\s*3\s*-\s*stop emailing me\s*$/im.test(body)) fail("followup-step", `step 2 is the numbered breakup: it needs the line "3 - stop emailing me"`);
      // Naming the installer's own domain in plain text is the finding, not a link; a URL or www. address is.
      const urls = linksIn(body).filter((l) => /^(?:https?:\/\/|www\.)/i.test(l));
      if (urls.length) fail("links", `a v2 cold email carries no link besides the unsubscribe link (the Scorecard goes out on reply): ${urls.join(", ")}`);
    }
    if (meta.step !== undefined && meta.step !== "") {
      const step = Number(meta.step);
      if (!Number.isInteger(step) || step < 0) fail("followup-step", `step "${meta.step}" must be 0, 1 or 2`);
      else if (step > MAX_FOLLOWUP_STEP) fail("followup-step", `step ${step}: one email and at most ${MAX_FOLLOWUP_STEP} follow-ups (day +3 and day +8), then no more`);
    }
  }
  if (kind === "followup") {
    const step = Number(meta.step);
    if (!meta.step) fail("followup-step", `missing "step:" (1 = day +3, 2 = day +8; there is no third)`);
    else if (!Number.isInteger(step) || step < 1) fail("followup-step", `step "${meta.step}" must be 1 or 2`);
    else if (step > MAX_FOLLOWUP_STEP) fail("followup-step", `step ${step}: there are at most ${MAX_FOLLOWUP_STEP} follow-ups (day +3 and day +8), then no more`);
  }
  if (SHORT_KINDS.has(kind)) {
    const words = emailWordCount(body);
    if (words > MAX_EMAIL_WORDS) fail("word-count", `${words} words (limit ${MAX_EMAIL_WORDS}, not counting the table, sender block or unsubscribe line)`);
    const links = [...new Set(linksIn(body).map((l) => l.toLowerCase()))];
    if (links.length > 1) fail("links", `${links.length} links (${links.join(", ")}); an email carries ONE link besides the unsubscribe link`);
  }
  return report;
}

/** Lint one batch of drafts. Async only because of the optional CRM checks. */
export async function lintBatch(drafts: Draft[], options: LintOptions = {}): Promise<BatchReport> {
  const today = options.today ?? sydneyToday();
  if (dayNumber(today) === null) throw new Error(`--today ${today} is not a YYYY-MM-DD date`);
  const opts = { ...options, today };
  const files: FileReport[] = [];
  const parsed: ParsedDraft[] = [];
  for (const d of drafts) {
    const p = parseDraft(d);
    if ("error" in p) {
      files.push({ path: d.path, failures: [{ rule: "front-matter", message: p.error }], warnings: [] });
      continue;
    }
    parsed.push(p);
    files.push(checkFile(p, opts));
  }
  const batch: Finding[] = [];
  const warnings: string[] = [];

  const versions = [...new Set(files.map((f) => f.template).filter((t): t is string => !!t))];
  if (versions.length > 1) batch.push({ rule: "template-versions", message: `${versions.length} template versions in one batch (${versions.join(", ")}); a batch uses one version` });

  if (!SENDER.legalName || !SENDER.phone) {
    if (files.some((f) => f.kind && SENDER_BLOCK_KINDS.has(f.kind))) {
      const unset = (["legalName", "phone"] as const).filter((k) => !SENDER[k]).map((k) => `SENDER.${k}`);
      warnings.push(`${unset.join(", ")} not set (SENDER_PHONE), so those sender details were checked for shape only, not against the real values`);
    }
  }

  const emailFiles = parsed.filter((p) => p.kind && EMAIL_KINDS.has(p.kind));
  if (!opts.crm) {
    if (emailFiles.length) warnings.push(`consent and suppression NOT checked for ${emailFiles.length} email recipient(s): run with --crm before sending`);
  } else if (!opts.crm.configured()) {
    batch.push({ rule: "crm", message: "--crm needs AIRTABLE_API_KEY and AIRTABLE_BASE_ID (read-only lookups)" });
  } else {
    const byPath = new Map(files.map((f) => [f.path, f]));
    for (const p of parsed) {
      const report = byPath.get(p.path)!;
      const to = p.meta.to?.trim();
      if (p.kind && EMAIL_KINDS.has(p.kind) && to && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
        if (p.kind !== "cold" && (await opts.crm.marketingBlocked(to))) report.failures.push({ rule: "consent", message: `${to} has no ConsentMarketing = true on a Leads row; no email without express consent` });
        if (await opts.crm.isSuppressed(to)) report.failures.push({ rule: "suppression", message: `${to} is on the Suppression list` });
      }
      if (p.meta.leadId) {
        const email = await opts.crm.leadEmail(p.meta.leadId);
        if (email === undefined) report.warnings.push(`leadId ${p.meta.leadId} not found in Leads`);
        else if (email && email.toLowerCase() !== to?.toLowerCase() && (await opts.crm.isSuppressed(email))) {
          report.failures.push({ rule: "suppression", message: `lead ${p.meta.leadId} (${email}) is on the Suppression list` });
        }
      }
    }
  }

  const ok = batch.length === 0 && files.every((f) => f.failures.length === 0);
  return { files, batch, warnings, ok };
}

export function formatReport(report: BatchReport): string {
  const out: string[] = [];
  for (const f of report.files) {
    const label = [f.kind, f.template].filter(Boolean).join(", ");
    out.push(`${f.failures.length ? "✗" : "✓"} ${f.path}${label ? ` (${label})` : ""}`);
    for (const x of f.failures) out.push(`    [${x.rule}] ${x.message}`);
    for (const w of f.warnings) out.push(`    ! ${w}`);
  }
  for (const x of report.batch) out.push(`✗ batch [${x.rule}] ${x.message}`);
  for (const w of report.warnings) out.push(`! ${w}`);
  const failed = report.files.filter((f) => f.failures.length).length;
  out.push(
    `${report.files.length} file(s): ${report.files.length - failed} passed, ${failed} failed${report.batch.length ? `, ${report.batch.length} batch failure(s)` : ""}. ${report.ok ? "OK" : "NOT READY TO SEND"}`,
  );
  return out.join("\n");
}
