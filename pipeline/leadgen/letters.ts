/**
 * Letters and call cards for site findings, in the outreach:lint draft
 * format (ops/drafts/README.md), plus print-ready HTML with a QR code and PDF
 * output through Playwright.
 *
 * Rules (handover A.7): one finding per letter, stated as a dated fact; it
 * must read as written for that installer (their domain, trade and corridor
 * appear in it); a QR code and URL to /audit?c=CODE; the full sender block
 * with the ABN; the opt-out line word for word. Names and postal addresses
 * come from the installer's OWN website, never from Places.
 */
import QRCode from "qrcode";
import { SITE } from "../../src/lib/site";
import { SENDER, senderProblems } from "../../src/lib/sender";
import { EXAMPLE_SENDER } from "../../src/lib/outreachLint";
import { ICP } from "./icp";
import { bestFinding } from "./score";
import type { Lead, Signal } from "./types";

export const LETTER_TEMPLATE = "site-letter.v1";
export const CALLCARD_TEMPLATE = "site-callcard.v1";
export const OPT_OUT_LINE = "Don't want mail from me? Tell me and I won't write again.";

export interface Sender {
  name: string;
  legalName: string;
  phone: string;
  /** Optional: empty when SENDER_POSTAL_ADDRESS is not set, and the block then has no postal line. */
  postalAddress: string;
  email: string;
}

/** The real sender (legal name in src/lib/site.ts; phone from SENDER_PHONE; optional postal address from SENDER_POSTAL_ADDRESS), or undefined if the phone is missing or either is malformed. */
export function realSender(): Sender | undefined {
  if (senderProblems().length) return undefined;
  return { name: SITE.founderFirstName, legalName: SENDER.legalName, phone: SENDER.phone, postalAddress: SENDER.postalAddress, email: SENDER.email };
}

/** Fictional sender for dry runs only (02 5550 is an ACMA range reserved for fiction). */
export const DRY_RUN_SENDER: Sender = { ...EXAMPLE_SENDER, email: SENDER.email };

export function sydneyDay(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Australia/Sydney" }).format(new Date(iso));
}

export function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Sydney" }).format(new Date(iso));
}

export function domainOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function auditUrl(code: string): string {
  return `growvera.com.au/audit?c=${code}`;
}

/** The QR target: the same page, tagged so src/lib/attribution.ts sourceFor() records "Letter". */
export function qrUrl(code: string, template = LETTER_TEMPLATE): string {
  return `https://www.${auditUrl(code)}&utm_source=letter&utm_medium=letter&utm_campaign=${template}`;
}

/** National digits to the way Australians write them: 02 4721 0000, 0412 345 678, 1300 123 456. */
export function formatAuPhone(digits: string): string {
  const d = digits.replace(/\D/g, "");
  if (/^04\d{8}$/.test(d) || /^1[38]00\d{6}$/.test(d)) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  if (/^0[2378]\d{8}$/.test(d)) return `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
  return d;
}

/** Page titles that are not a business name ("Home", "Welcome", ...). */
export const GENERIC_NAME = /^(?:home(?:\s*page)?|welcome|index|contact(?:\s*us)?|about(?:\s*us)?|untitled|default|coming soon|website|my site)$/i;

export const TRADE_WORDS: Record<Lead["trade"], { short: string; plural: string }> = {
  solar: { short: "solar", plural: "solar and battery installers" },
  hvac: { short: "air conditioning", plural: "air conditioning installers" },
};

/** The dated finding, in neutral words. Every sentence is a fact we checked. */
export function findingText(lead: Lead, signal: Signal): { headline: string; body: string } {
  const domain = domainOf(lead.site.finalUrl ?? lead.site.inputUrl);
  const day = longDate(signal.fetchedAt);
  const shownNumber = lead.site.identity.phones.length > 0;
  switch (signal.id) {
    case "no_tel_link":
      return {
        headline: `${day}: what I found on the home page of ${domain}`,
        body: shownNumber
          ? `The home page shows your number, ${formatAuPhone(lead.site.identity.phones[0])}, as plain text. It is not set up as a tap-to-call link (the kind a phone can dial with one tap).`
          : `The home page has no tap-to-call link (the kind of link a phone can dial with one tap).`,
      };
    case "no_enquiry_form":
      return {
        headline: `${day}: what I found on the home page of ${domain}`,
        body: `I could not find an enquiry form or an online booking link on the home page.`,
      };
    case "site_unreachable":
      return {
        headline: `${day}: the website on your Google listing did not load`,
        body: `${domain} is the website on your Google listing. It did not load when I tried it on ${day}, with and without "www" and on both http and https.`,
      };
    case "site_mismatch":
      return {
        headline: `${day}: the website on your Google listing`,
        body: `${domain} is the website on your Google listing. When I opened it on ${day}, it did not show your phone number or mention ${TRADE_WORDS[lead.trade].short}.`,
      };
    default:
      throw new Error(`signal ${signal.id} is scoring-only and is never quoted`);
  }
}

export interface LetterOptions {
  sender: Sender;
  /** Business name and postal address from the installer's own website. */
  businessName: string;
  postalAddress: string;
}

/** Sender block lines, labelled the way outreach:lint reads them. The postal line only when one is set. */
export function senderBlock(s: Sender, withEmail: boolean): string {
  return [`Name: ${s.name}`, `Legal name: ${s.legalName}`, `ABN: ${SITE.abn}`, `Phone: ${s.phone}`, ...(withEmail ? [`Email: ${s.email}`] : []), ...(s.postalAddress ? [`Postal address: ${s.postalAddress}`] : [])].join("\n");
}

export function buildLetter(lead: Lead, o: LetterOptions): { draft: string; signal: Signal } {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding; it is not written to`);
  const f = findingText(lead, signal);
  const corridor = ICP.corridors[lead.corridor].label;
  const trade = TRADE_WORDS[lead.trade];
  const day = longDate(signal.fetchedAt);
  const draft = `---
kind: letter
findingType: site
template: ${LETTER_TEMPLATE}
leadId: ${lead.id}
findingDate: ${sydneyDay(signal.fetchedAt)}
---
# ${f.headline}

${o.businessName}
${o.postalAddress}

Hello ${o.businessName},

I'm ${o.sender.name} from GrowVera. I work with ${trade.plural} around ${corridor} on their website, Google reviews and follow-up. On ${day} I checked the home page of the website on your Google listing.

What I found: ${f.body}

How I checked: I loaded the home page on ${day} and read its code. It is a snapshot of that day, checked on ${day}: sites change. I have not seen your enquiries or your results, and this letter says nothing about them.

If you'd like the free Scorecard (your website on a phone, your Google reviews next to nearby installers, and what AI assistants say), scan the code or go to ${auditUrl(lead.code)}. I may also ring you to ask whether you'd like it emailed.

Who is writing

${senderBlock(o.sender, true)}

${OPT_OUT_LINE}
`;
  return { draft, signal };
}

export function buildCallCard(lead: Lead, o: { sender: Sender; businessName: string; dncWashedAt: string }): string {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding`);
  const f = findingText(lead, signal);
  const day = longDate(signal.fetchedAt);
  const domain = domainOf(lead.site.finalUrl ?? lead.site.inputUrl);
  return `---
kind: callcard
findingType: site
template: ${CALLCARD_TEMPLATE}
leadId: ${lead.id}
findingDate: ${sydneyDay(signal.fetchedAt)}
dncWashedAt: ${o.dncWashedAt}
---
# Call card: ${o.businessName}

Before you dial: the number was washed against the Do Not Call Register on ${o.dncWashedAt}. If it is on the register, do not call. Call only between 9am and 8pm on weekdays and 9am and 5pm on Saturdays; never on Sundays or national public holidays. Use the number shown on ${domain}, and check it is the same one on their Google listing.

Open: "Hi, it's ${o.sender.name} from GrowVera. I sent you a letter about your website, ${domain}. Is now a good time for a quick question?"

If no, or not interested: "No worries, thanks for your time." Record "no" or "do not contact" and end the call. If they say stop, don't call or write again: record "do not contact".

The finding (${day}): ${f.body} It's a snapshot of that day. Do not say what it means for their work.

The ask: "Can I email you the free Scorecard?" Only a clear yes counts. Record their words and the date with npm run leads -- outcome, then put the email address on their Leads row with ConsentMarketing ticked. Do not write the address in the lead store.

If asked who we are: GrowVera, ABN ${SITE.abn}, Sydney. Email ${SITE.email}.
`;
}

// ---------- print

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

import { draftBody } from "./draft";
export { draftBody };

function mdToHtml(md: string): string {
  return md
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const h = block.match(/^(#{1,3})\s+(.*)$/);
      if (h) return `<h${h[1].length}>${esc(h[2])}</h${h[1].length}>`;
      return `<p>${block.split("\n").map(esc).join("<br>")}</p>`;
    })
    .join("\n");
}

export async function qrSvg(code: string): Promise<string> {
  return QRCode.toString(qrUrl(code), { type: "svg", errorCorrectionLevel: "M", margin: 1 });
}

/** A4 page. The QR code points to /audit?c=CODE. `banner` watermarks drafts and dry runs. */
export async function printHtml(draft: string, opts: { code?: string; banner?: string; title: string }): Promise<string> {
  const qr = opts.code ? await qrSvg(opts.code) : "";
  return `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><title>${esc(opts.title)}</title>
<style>
@page { size: A4; margin: 18mm 18mm; }
body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #111; }
h1 { font-size: 14pt; margin: 0 0 6mm; }
p { margin: 0 0 3.5mm; }
.qr { float: right; width: 30mm; margin: 0 0 3mm 5mm; text-align: center; font-size: 7.5pt; }
.qr svg { width: 30mm; height: 30mm; }
.banner { position: fixed; top: 40%; left: 0; right: 0; text-align: center; font-size: 40pt; font-weight: bold; color: rgba(190,20,20,.25); transform: rotate(-22deg); }
</style></head><body>
${opts.banner ? `<div class="banner">${esc(opts.banner)}</div>` : ""}
${qr ? `<div class="qr">${qr}<div>${esc(auditUrl(opts.code!))}</div></div>` : ""}
${mdToHtml(draftBody(draft))}
</body></html>`;
}

/** Print HTML files to PDF with the repo's Playwright. One browser for the batch. */
export async function toPdfs(jobs: { html: string; pdfPath: string }[]): Promise<void> {
  if (!jobs.length) return;
  const { chromium } = await import("playwright");
  // CHROMIUM_PATH: use an already-installed Chromium when the bundled one is missing.
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const page = await browser.newPage();
    for (const j of jobs) {
      await page.setContent(j.html, { waitUntil: "load" });
      await page.pdf({ path: j.pdfPath, format: "A4", printBackground: true });
    }
  } finally {
    await browser.close();
  }
}

// ---------- cold email (owner decision 10 Dec 2026; docs/growth/law-check.md)

export const COLD_TEMPLATE = "site-cold.v1";
export const STOP_LINE = "Reply STOP and I'll remove you within 2 business days.";

/** Where on their site the address was seen, in plain words ("contact", "home", "about us"). */
export function pageLabel(pageUrl: string): string {
  try {
    const path = new URL(pageUrl).pathname.replace(/\/+$/, "");
    if (!path) return "home";
    const last = decodeURIComponent(path.split("/").pop() ?? "").replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ").trim().toLowerCase();
    return /contact/.test(last) ? "contact" : last.slice(0, 30) || "home";
  } catch {
    return "contact";
  }
}

/** The one link in a cold email: the Scorecard page, tagged so src/lib/attribution.ts records the code. */
export function coldLink(code: string): string {
  return `https://www.${auditUrl(code)}&utm_source=email&utm_medium=email&utm_campaign=${COLD_TEMPLATE}`;
}

export interface ColdOptions {
  sender: Sender;
  businessName: string;
  contact: { email: string; pageUrl: string; seenAt: string };
  /** 0 = first email, 1 = day +3, 2 = day +8. */
  step: 0 | 1 | 2;
  /** When the first email was sent (follow-ups refer to it). */
  firstSentAt?: string;
}

/**
 * A cold B2B email under inferred consent (Spam Act Sch 2 cl 4(2)): relevant
 * to their business (their own website's enquiry path), says where the
 * address came from (APP 5), names the sender with the ABN (s17), carries a
 * STOP line and the unsubscribe link (s18), and one dated fact (ACL s18).
 */
export function buildColdEmail(lead: Lead, o: ColdOptions): { draft: string; signal: Signal } {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding; nothing true and specific to write`);
  const f = findingText(lead, signal);
  const domain = domainOf(lead.site.finalUrl);
  const day = longDate(signal.fetchedAt);
  const seen = longDate(o.contact.seenAt);
  const trade = TRADE_WORDS[lead.trade];
  const corridor = ICP.corridors[lead.corridor].label;
  const source = `I found this address on your website's ${pageLabel(o.contact.pageUrl)} page on ${seen}.`;
  const subject =
    o.step === 0 ? `${domain}: something I noticed on the home page` : o.step === 1 ? `Following up: ${domain}: something I noticed on the home page` : `Last note: ${domain}`;
  const body =
    o.step === 0
      ? `Hi ${o.businessName},

I'm ${o.sender.name} from GrowVera in Sydney. I help ${trade.plural} around ${corridor} with their website, reviews and follow-up.

I checked the home page of ${domain} on ${day}. ${f.body}

That's a snapshot, checked on ${day}; sites change. I haven't seen your enquiries or results.

If useful, the free Scorecard checks your site on a phone, your Google reviews and AI assistant answers:
${coldLink(lead.code)}`
      : `Hi ${o.businessName},

${o.step === 1 ? "A short follow-up" : "One last note"} on my email of ${longDate(o.firstSentAt ?? signal.fetchedAt)} about the home page of ${domain}, checked on ${day}. It's a snapshot of that day: sites change.

The free Scorecard is here if it's useful:
${coldLink(lead.code)}${o.step === 2 ? "\n\nI won't write again after this one." : ""}`;
  const draft = `---
kind: cold
findingType: site
template: ${COLD_TEMPLATE}
to: ${o.contact.email}
leadId: ${lead.id}
findingDate: ${sydneyDay(signal.fetchedAt)}
subject: ${subject}
step: ${o.step}
---
${body}

${source}

${STOP_LINE}
Unsubscribe: {{unsubscribe_url}}

${senderBlock(o.sender, false)}
`;
  return { draft, signal };
}
