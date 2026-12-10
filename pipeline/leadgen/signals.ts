/**
 * Pure functions over the HTML of an installer's own home page (no network).
 * Quotable signals are neutral facts we may state in a letter, with their
 * fetch date. Scoring signals are never quoted. See docs/growth/PLAN.md A4.
 */
import type { Signal, SiteIdentity, Trade } from "./types";

export const STATIC_HTML_LIMIT = "Static HTML only: tags or forms injected by JavaScript are not seen.";

export const TAG_PATTERNS = {
  ads: /googleadservices\.com|AW-\d{6,}|googleads\.g\.doubleclick\.net/,
  meta: /connect\.facebook\.net\/[^"']{0,300}fbevents\.js|fbq\(/,
  gtm: /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]+/,
};

export const TRADE_WORDS: Record<Trade, string[]> = {
  solar: ["solar", "battery", "batteries", "inverter", "panels", "photovoltaic", "PV", "CEC"],
  hvac: [
    "air conditioning",
    "air-conditioning",
    "ducted",
    "HVAC",
    "split system",
    "heating",
    "cooling",
    "refrigeration",
    "ARCtick",
  ],
};

const BOOKING_OR_FORM_TOOL =
  /<(?:a|link|iframe|script)\b[^>]*?\b(?:href|src)\s*=\s*["'][^"']*?(?:calendly|cal\.com|servicem8|simpro|tradify|jotform|typeform|hsforms|gform|wpforms|wpcf7|formspree|acuity|setmore)/i;

const ADDRESS_RE =
  /(?:PO Box \d+|\d+[A-Za-z]?(?:\/\d+)?\s+[A-Z][A-Za-z' ]+?\s(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Place|Pl|Parade|Pde|Highway|Hwy|Lane|Close|Crescent|Cres|Court|Ct|Way|Boulevard|Blvd))[,\s]+[A-Za-z' ]+,?\s+(?:NSW|VIC|QLD|SA|WA|TAS|ACT|NT)\s+\d{4}/;

const NAMED_ENTITIES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

/** Visible text: scripts, styles and comments removed, tags stripped, whitespace collapsed. */
export function visibleText(html: string): string {
  const stripped = html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ");
  return decodeEntities(stripped).replace(/\s+/g, " ").trim();
}

/** Value of one attribute in an attribute string (the inside of a tag). */
function attrOf(attrs: string, name: string): string | undefined {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

export function hasTelLink(html: string): boolean {
  return /href\s*=\s*["']\s*tel:/i.test(html);
}

function isSearchInput(attrs: string): boolean {
  const name = attrOf(attrs, "name") ?? "";
  const type = attrOf(attrs, "type") ?? "";
  return /^(q|s|search)$/i.test(name) || /^search$/i.test(type);
}

export function hasEnquiryPath(html: string): boolean {
  if (BOOKING_OR_FORM_TOOL.test(html)) return true;
  for (const part of html.split(/<form\b/i).slice(1)) {
    const close = part.search(/<\/form\s*>/i);
    const body = close >= 0 ? part.slice(0, close) : part.slice(0, 20000);
    const gt = body.indexOf(">");
    if (gt < 0) continue;
    const openTag = body.slice(0, gt);
    const inner = body.slice(gt + 1);
    if ((attrOf(openTag, "role") ?? "").toLowerCase() === "search") continue;
    const fields = [...inner.matchAll(/<input\b([^>]*)>/gi)]
      .map((m) => m[1])
      .filter((a) => !/^(hidden|submit|button|reset|image)$/i.test(attrOf(a, "type") ?? ""));
    const textareas = (inner.match(/<textarea\b/gi) ?? []).length;
    if (textareas === 0 && fields.length === 0) continue;
    if (textareas === 0 && fields.length === 1 && isSearchInput(fields[0])) continue;
    return true;
  }
  return false;
}

function siteName(html: string): string | undefined {
  const clean = (s: string) => decodeEntities(s).replace(/\s+/g, " ").trim() || undefined;
  for (const meta of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (attrOf(meta, "property") === "og:site_name") {
      const content = attrOf(meta, "content");
      const name = content && clean(content);
      if (name) return name;
    }
  }
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!title) return undefined;
  const first = clean(title[1])?.split(/\s+(?:\||–|-)\s+/)[0];
  return first ? first.trim() || undefined : undefined;
}

const AU_NATIONAL_PATTERNS: RegExp[] = [
  /\(?\b0[2378]\)?[\s.-]?\d{4}[\s.-]?\d{4}\b/g, // landlines
  /\b04\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/g, // mobiles
  /\b13[\s.-]?\d{2}[\s.-]?\d{2}\b/g, // 13 numbers
  /\b1[38]00[\s.-]?\d{3}[\s.-]?\d{3}\b/g, // 1300 / 1800
];
const AU_INTL_PATTERN = /\+61((?:[\s.()-]*\d){9}|(?:[\s.()-]*\d){10})(?!\d)/g;

function extractPhones(html: string, text: string): string[] {
  const telValues = [...html.matchAll(/href\s*=\s*["']\s*tel:([^"']*)["']/gi)].map((m) => decodeEntities(m[1]));
  const hay = [...telValues, text].join(" \n ");
  const found = new Set<string>();
  for (const pattern of AU_NATIONAL_PATTERNS) {
    for (const m of hay.matchAll(pattern)) found.add(m[0].replace(/\D/g, ""));
  }
  for (const m of hay.matchAll(AU_INTL_PATTERN)) {
    const digits = m[1].replace(/\D/g, "");
    if (digits.length === 9) found.add("0" + digits);
    else if (digits.length === 10 && digits.startsWith("0")) found.add(digits);
  }
  return [...found];
}

export function extractIdentity(html: string): SiteIdentity {
  const text = visibleText(html);
  const identity: SiteIdentity = { phones: extractPhones(html, text) };
  const name = siteName(html);
  if (name) identity.name = name;
  const abn = text.match(/ABN[:\s]*(\d{2}\s?\d{3}\s?\d{3}\s?\d{3})/);
  if (abn) identity.abn = abn[1].replace(/\s/g, "");
  const address = text.match(ADDRESS_RE);
  if (address) identity.postalAddress = address[0].replace(/\s+/g, " ").trim();
  return identity;
}

/** The first trade word (as listed in TRADE_WORDS) found on word boundaries, or undefined. */
export function findTradeWord(text: string, trade: Trade): string | undefined {
  for (const word of TRADE_WORDS[trade]) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, "i").test(text)) return word;
  }
  return undefined;
}

export function detectSignals(html: string, fetchedAt: string): Signal[] {
  const signals: Signal[] = [];
  if (!hasTelLink(html)) {
    signals.push({
      id: "no_tel_link",
      kind: "quotable",
      fetchedAt,
      detail: "No tap-to-call (tel:) link on the home page",
    });
  }
  if (!hasEnquiryPath(html)) {
    signals.push({
      id: "no_enquiry_form",
      kind: "quotable",
      fetchedAt,
      detail: "No enquiry form or online booking link on the home page",
    });
  }
  if (TAG_PATTERNS.ads.test(html)) {
    signals.push({
      id: "ads_tag",
      kind: "scoring",
      fetchedAt,
      detail: "Google Ads tag present (tracking installed, not proof of spend)",
    });
  }
  if (TAG_PATTERNS.meta.test(html)) {
    signals.push({ id: "meta_pixel", kind: "scoring", fetchedAt, detail: "Meta (Facebook) pixel present" });
  }
  if (TAG_PATTERNS.gtm.test(html)) {
    signals.push({ id: "gtm", kind: "scoring", fetchedAt, detail: "Google Tag Manager present" });
  }
  return signals;
}

/**
 * Spam Act Sch 2 cl 4(2)(d): inferred consent fails if the address is published
 * with "a statement to the effect that the relevant electronic account-holder
 * does not want to receive unsolicited commercial electronic messages". This
 * finds the common wordings; the person adding the address also confirms it.
 */
const REFUSAL = /\b(?:no\s+(?:unsolicited|marketing|sales|spam|solicitation)\b[^.<]{0,60}|(?:do|does)\s+not\s+(?:send|wish\s+to\s+receive|want)\b[^.<]{0,40}(?:unsolicited|marketing|sales|spam|commercial)|unsolicited\s+(?:commercial\s+)?(?:emails?|messages?|marketing)\s+(?:are\s+)?not\s+(?:wanted|accepted|welcome)|not\s+to\s+be\s+used\s+for\s+(?:marketing|sales|unsolicited)|unsolicited\b[^.<]{0,60}?\b(?:e-?mails?|marketing|sales|offers?|solicitations?|messages?|approaches|calls?)\b|\b(?:e-?mails?|marketing|sales|offers?|messages?|approaches)\b[^.<]{0,60}?\bunsolicited\b|no\s+cold\s+(?:calls?|calling|e-?mails?|outreach|approaches|pitches)|no\s+(?:agencies|marketers|telemarketers|recruiters|sales\s+(?:calls|reps|people|pitches))\b|(?:do|does|will)\s+not\s+accept\s+(?:sales|marketing|advertising|unsolicited)|not\s+for\s+(?:marketing|sales|advertising)\s+(?:purposes|enquiries|e-?mails|approaches))/i;

export function refusalPhrase(html: string): string | null {
  const m = visibleText(html).match(REFUSAL);
  return m ? m[0].trim().slice(0, 120) : null;
}

/**
 * Is this exact address shown on the page (as text or a mailto: link)? Used only
 * to CONFIRM an address a person typed in. Nothing here searches for or
 * collects addresses (Spam Act Part 3).
 */
export function addressShown(html: string, email: string): boolean {
  const e = email.trim().toLowerCase();
  const esc = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Whole address only: "myinfo@x" must not confirm "info@x".
  const whole = new RegExp(`(?<![a-z0-9._%+-])${esc}(?![a-z0-9._%+-]*[a-z0-9])`, "i");
  const decoded = decodeEntities(html).toLowerCase();
  return new RegExp(`mailto:${esc}(?![a-z0-9._%+-]*[a-z0-9])`, "i").test(decoded) || whole.test(visibleText(html));
}
