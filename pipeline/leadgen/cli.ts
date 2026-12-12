/**
 * Lead generation CLI (docs/growth/PLAN.md). The system never posts, calls or
 * emails anyone: it prepares, and the founder acts and records the outcome.
 *
 *   npm run leads -- dry-run [--today YYYY-MM-DD]          offline batch of 20 from fixtures
 *   npm run leads -- discover --trade solar --corridor penrith   live Places pull (needs GOOGLE_PLACES_API_KEY)
 *   npm run leads -- contact add LEAD_ID --email ADDRESS --page URL --basis owner|role --no-refusal-statement --by Basem
 *        an address YOU copied by hand from the installer's own site (Spam Act Sch 2 cl 4(2)); see docs/growth/law-check.md
 *   npm run leads -- emails --by Basem                     queue a first cold email for each graded lead with an evidenced address
 *   npm run leads -- followups --by Basem                  queue the day +3 and day +8 follow-ups that are due (then no more)
 *   npm run leads -- send KEY                              print an APPROVED email ready to send from your mailbox (nothing is sent)
 *   npm run leads -- letters --by Basem                    OFF: letters (needs LEADGEN_OPT_IN=letters)
 *   npm run leads -- queue [list|next|show|approve|reject|edit|printed|posted|cancel] [KEY] --by Basem
 *        approve needs --confirmed: you opened their site on a phone and the finding is still true
 *   npm run leads -- suppress LEAD_ID --reason "asked by post not to write" --by Basem
 *   npm run leads -- email-sent LEAD_ID --step email|followup1|followup2 --by Basem
 *   npm run leads -- render KEY                            OFF: PDF of one approved letter (needs LEADGEN_OPT_IN=letters)
 *   npm run leads -- wash LEAD_ID --on-register no --by Basem    OFF: Do Not Call wash (needs LEADGEN_OPT_IN=calls)
 *   npm run leads -- callcard LEAD_ID --by Basem           OFF: call card (needs LEADGEN_OPT_IN=calls and a fresh wash)
 *   npm run leads -- outcome LEAD_ID --result yes|not_now|no|wrong_number|do_not_contact [--note "..."] --by Basem
 *   npm run leads -- consent LEAD_ID --channel email --granted yes --words "..." --by Basem
 *   npm run leads -- funnel-import                          read Scorecard requests with a letter code from Airtable Leads (1-2 API calls)
 *   npm run leads -- list                                  each lead: id, code, grade, website, whether an address is recorded
  npm run leads -- collect [--limit 20]                  find each lead's address on its OWN website (evidence to the CRM first)
  npm run leads -- outreach status|discover|approve-batch --by Basem|tick|loop
       automatic outreach (LEADGEN_AUTOSEND=off|batch|auto; off by default): docs/growth/first-batch.md
  npm run leads -- due | funnel | held
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { formatReport, lintBatch, sydneyToday } from "../../src/lib/outreachLint";
import { CODE_ALPHABET, CODE_LENGTH } from "../cells/prospects";
import { candidates as fixtureCandidates, fixtureDeps, fixtureEmail } from "./fixtures";
import { defaultDeps, safeGet, type FetchDeps } from "./fetchSafe";
import { addressShown, refusalPhrase } from "./signals";
import { formatFunnel, funnel } from "./funnel";
import { ICP } from "./icp";
import { buildCallCard, buildColdEmail, buildLetter, COLD_TEMPLATE, draftBody, DRY_RUN_SENDER, GENERIC_NAME, LETTER_TEMPLATE, printHtml, realSender, toPdfs, type Sender } from "./letters";
import { assertNotSuppressed, readyToSend, syncSuppression } from "./send";
import { collectAddress, COLLECTOR_VERSION } from "./collect";
import { recordEvidence, type EvidenceWriter } from "./evidence";
import { outreachConfig, outreachStateIO, ownerApprovesToday, realDeps, tick } from "./autosend";
import { campaignBody, instantlyClient } from "./instantly";
import { ensureProviderSuppression, providerConfig, providerTick, queueSequences, weeklyCleanup, type ProviderDeps } from "./provider";
import { draftSequence } from "./sequence";
import { exportRows, spotCheckSample, toCsv, weeklySummary } from "./export";
import { openIncidents, suppressEverywhere, type SuppressTargets } from "./gates";
import { replySla, REPLY_SLA_HOURS } from "./replies";
import { realTransport, route as routeLlm, type RouteOpts, type SpendLedger } from "../llmRoute";
import { openCrmStore, type CrmSession } from "./crmStore";
import { installRedactingConsole, publicLogs } from "./log";
import { senderProblems } from "../../src/lib/sender";
import { recordCall, recordConsent, isSuppressed } from "./outcomes";
import { edit, enqueue, gatedTransition, next, weeklyCap, weeklyLetterCount } from "./queue";
import { assertCollectionPolicyLive, assertPolicyLive } from "./send";
import { addBusinessDays, callingHoursOk, dueTouches, heldShare, DNC_MAX_AGE_DAYS } from "./schedule";
import { scoreLead } from "./score";
import { checkSite } from "./siteCheck";
import { LeadStore, storeDir } from "./store";
import type { Candidate, CallResult, ContactEvidence, Corridor, Lead, QueueStatus, Trade } from "./types";

export const dryRunDir = () => join(storeDir(), "dry-run");
export const DRY_RUN_BANNER = "DRY RUN - SAMPLE SENDER - DO NOT SEND";
const BATCH_SIZE = 20;

/** Deterministic 6-character code from the place id (same alphabet as the cell runner). */
export function leadCode(placeId: string): string {
  const buf = createHash("sha256").update(`leadgen|${placeId}`).digest();
  let out = "";
  for (let i = 0; i < CODE_LENGTH; i++) out += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length];
  return out;
}

export function leadId(placeId: string): string {
  return `lg-${createHash("sha256").update(placeId).digest("hex").slice(0, 12)}`;
}

/** Check, score and build a stored Lead. Places fields stay in `c`, in memory; only placeId is kept. */
export async function assess(c: Candidate, deps: FetchDeps, store: LeadStore, now: Date): Promise<{ lead: Lead; disqualified?: string }> {
  const site = await checkSite({ website: c.website, phone: c.phone, trade: c.trade }, deps, () => now);
  const id = leadId(c.placeId);
  const score = scoreLead({ site, reviewCount: c.reviewCount, name: c.name, suppressed: isSuppressed(store, id), now });
  const at = now.toISOString();
  const lead: Lead = { id, placeId: c.placeId, trade: c.trade, corridor: c.corridor, code: leadCode(c.placeId), site, score, createdAt: at, updatedAt: at };
  return { lead, disqualified: score.disqualified };
}

/** Why a lead's letter must be held for the owner: no name or postal address on their own site. */
export function holdReason(lead: Lead): string | undefined {
  const name = lead.site.identity.name?.trim();
  if (!name || name.length < 3 || GENERIC_NAME.test(name)) return `no usable business name on their own website${name ? ` (page title "${name}")` : ""}`;
  if (!lead.site.identity.postalAddress) return "no postal address on their own website (service-area business): owner decides";
  return undefined;
}

export function queueLetter(store: LeadStore, lead: Lead, sender: Sender, by: string, now: Date) {
  const hold = holdReason(lead);
  const { draft, signal } = buildLetter(lead, {
    sender,
    businessName: lead.site.identity.name ?? "the business owner",
    postalAddress: lead.site.identity.postalAddress ?? "Address not found on their website",
  });
  return enqueue(store, { leadId: lead.id, step: "letter", template: LETTER_TEMPLATE, draft, signal: signal.id, hold }, by, now);
}

function latestWash(store: LeadStore, id: string, now: Date) {
  const w = store
    .events(id)
    .filter((e) => e.type === "dnc_wash")
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  if (!w || w.type !== "dnc_wash") return undefined;
  const age = (now.getTime() - new Date(w.at).getTime()) / 86_400_000;
  return age <= DNC_MAX_AGE_DAYS ? w : undefined;
}

// ---------- dry run

export async function dryRun(opts: { now?: Date; pdf?: boolean; log?: (s: string) => void } = {}) {
  const now = opts.now ?? new Date();
  const log = opts.log ?? console.log;
  const day = sydneyToday(now);
  const DRY_RUN_DIR = dryRunDir();
  rmSync(DRY_RUN_DIR, { recursive: true, force: true });
  const store = new LeadStore(join(DRY_RUN_DIR, "store"));
  const batch = join(DRY_RUN_DIR, `batch-${day}`);
  mkdirSync(join(batch, "emails"), { recursive: true });
  const deps = fixtureDeps();
  const by = "dry-run";

  const rows: string[] = [];
  const assessed: Lead[] = [];
  const names = new Map<string, string>();
  for (const c of fixtureCandidates()) {
    if (c.website && !/\.example\/?$/.test(new URL(c.website).hostname + "/") && !/facebook\.com/.test(c.website)) throw new Error(`dry run refuses a non-fixture site: ${c.website}`);
    const { lead, disqualified } = await assess(c, deps, store, now);
    names.set(lead.id, c.name);
    // Fixture names are fictional; the report shows them so the owner can follow the batch.
    rows.push(`| ${c.name} | ${lead.code} | ${lead.site.status} | ${disqualified ? `disqualified: ${disqualified}` : `${lead.score.grade} (${lead.score.total})`} | ${lead.score.reason.replace(/\|/g, "/")} |`);
    if (disqualified) continue;
    store.upsertLead(lead);
    assessed.push(lead);
  }
  const writable = assessed.filter((l) => l.score.grade !== "D").sort((a, b) => b.score.total - a.score.total);

  // Stand-in for the person copying each address by hand from the contact page. The checks are the real ones.
  const refused: string[] = [];
  let queued = 0;
  for (const lead of writable) {
    if (queued >= BATCH_SIZE) break;
    const slug = new URL(lead.site.finalUrl ?? "https://x.example/").hostname.replace(/\.example$/, "").replace(/^www\./, "");
    const contact = await checkContact(lead, { email: fixtureEmail(slug), pageUrl: `https://${slug}.example/contact`, basis: "role", noRefusalStatement: true, by, now }, deps);
    try {
      store.addContact(contact);
    } catch (err) {
      refused.push(`| ${names.get(lead.id)} | ${lead.code} | ${(err as Error).message.replace(/\|/g, "/")} |`);
      continue;
    }
    const item = queueColdEmail(store, lead, DRY_RUN_SENDER, contact, 0, by, now);
    writeFileSync(join(batch, "emails", `${lead.code}-${item.hold ? "HELD" : "email"}.md`), item.draft);
    queued++;
  }

  // Every batch passes outreach:lint.
  const drafts = readdirSync(join(batch, "emails"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({ path: relative(process.cwd(), join(batch, "emails", f)), raw: readFileSync(join(batch, "emails", f), "utf8") }));
  const lint = await lintBatch(drafts, { today: day, publicEnginesRaw: "" });

  const queue = store.queue();
  const held = queue.filter((q) => q.hold).length;
  const report = `# Dry-run batch ${day}: first emails

Offline, from fictional fixtures (pipeline/leadgen/fixtures). Sample sender (Sam Citizen, 02 5550 1234). Addresses are fictional (.example).
Nothing was sent. In a real run Basem copies each address by hand and the checks below run on it (docs/growth/law-check.md).

- Candidates assessed: ${fixtureCandidates().length}; disqualified: ${fixtureCandidates().length - assessed.length}
- First emails queued: ${queue.length} (cap ${BATCH_SIZE} a week); held for the owner: ${held}
- Addresses refused by the consent checks: ${refused.length}
- outreach:lint: ${lint.ok ? "PASS" : "FAIL"}

## Every candidate

| Business (fictional) | Code | Site | Grade | Reason |
|---|---|---|---|---|
${rows.join("\n")}

## Addresses refused (Spam Act Sch 2 cl 4(2))

| Business | Code | Why |
|---|---|---|
${refused.join("\n") || "| none | | |"}

## Queue

| Key | Status | Signal quoted | Hold |
|---|---|---|---|
${queue.map((q) => `| ${q.key} | ${q.status} | ${q.signal ?? ""} | ${q.hold ?? ""} |`).join("\n")}

## outreach:lint

\`\`\`
${formatReport(lint)}
\`\`\`
`;
  // The v2 three-email sequence (sending through Instantly) for the same leads: drafted from stored data,
  // through the code gate (every date, domain and number in stored data, plus outreach:lint). Template sentence, no model.
  mkdirSync(join(batch, "sequences"), { recursive: true });
  const sequences: { leadId: string; verdict: "pass" | "held"; reasons: string[] }[] = [];
  for (const q of queue) {
    const lead = store.getLead(q.leadId);
    const contact = store.contacts(q.leadId).at(-1);
    if (!lead || !contact) continue;
    const { drafts: seq, drafting } = await draftSequence(lead, { sender: DRY_RUN_SENDER, businessName: lead.site.identity.name ?? "there", contact, tier: "B", now });
    seq.forEach((d, i) => writeFileSync(join(batch, "sequences", `${lead.code}-${i + 1}.md`), d));
    sequences.push({ leadId: lead.id, verdict: drafting.verdict, reasons: drafting.reasons });
  }
  const seqPass = sequences.filter((x) => x.verdict === "pass").length;
  writeFileSync(join(batch, "REPORT.md"), `${report}
## Sequence v2 (site-cold.v2, three emails each)

${seqPass} of ${sequences.length} sequences pass the code gate. Files: sequences/CODE-1.md to -3.md.
${sequences.filter((x) => x.verdict === "held").map((x) => `- ${x.leadId}: ${x.reasons.join("; ")}`).join("\n")}
`);
  log(`Dry run: ${queue.length} first emails (${held} held, ${refused.length} addresses refused) in ${batch}`);
  log(`outreach:lint ${lint.ok ? "PASS" : "FAIL"}; sequence v2: ${seqPass} of ${sequences.length} pass the code gate`);
  return { store, batch, lint, queue, held, refused, sequences };
}

// ---------- live discovery (official Places API only; nothing from Places is stored but placeId)

interface PlacesResponse {
  places?: { id: string; displayName?: { text: string }; nationalPhoneNumber?: string; websiteUri?: string; userRatingCount?: number; rating?: number }[];
}

export async function placesSearch(trade: Trade, corridor: Corridor, fetchImpl: typeof fetch = fetch): Promise<Candidate[]> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error("GOOGLE_PLACES_API_KEY is not set. Ask the owner before a live pull; never commit the key.");
  const res = await fetchImpl("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.nationalPhoneNumber,places.websiteUri,places.userRatingCount,places.rating",
    },
    body: JSON.stringify({ textQuery: `${ICP.trades[trade].query} in ${ICP.corridors[corridor].searchArea}`, maxResultCount: 20, regionCode: "AU" }),
  });
  if (!res.ok) throw new Error(`Places API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as PlacesResponse;
  return (data.places ?? []).map((p) => ({ placeId: p.id, name: p.displayName?.text ?? "", phone: p.nationalPhoneNumber, website: p.websiteUri, reviewCount: p.userRatingCount, rating: p.rating, trade, corridor }));
}

/** businessStatus from Place Details (in memory only), or undefined without a key. */
export async function placeStatus(placeId: string, fetchImpl: typeof fetch = fetch): Promise<string | undefined> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key || placeId.startsWith("FIXTURE_")) return undefined;
  const res = await fetchImpl(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, { headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "id,businessStatus" } });
  if (!res.ok) throw new Error(`Places API ${res.status} for a place refetch: ${(await res.text()).slice(0, 200)}`);
  return ((await res.json()) as { businessStatus?: string }).businessStatus;
}

/**
 * Confirms an address a PERSON typed in: the page is on the lead's own site, the
 * address is shown there, and no "no unsolicited messages" statement is on the
 * page (Spam Act Sch 2 cl 4(2)(b), (d)). It never searches for addresses.
 */
export async function checkContact(
  lead: Lead,
  i: { email: string; pageUrl: string; basis: "owner" | "role"; noRefusalStatement: boolean; by: string; now: Date },
  deps: FetchDeps,
): Promise<ContactEvidence> {
  if (i.basis !== "owner" && i.basis !== "role") throw new Error("--basis must be owner (a sole trader's or owner's own address) or role (the business's enquiries or sales address)");
  if (!i.noRefusalStatement) throw new Error("confirm with --no-refusal-statement that you checked there is no 'no unsolicited messages' statement near the address (Sch 2 cl 4(2)(d))");
  const own = (lead.site.finalUrl && new URL(lead.site.finalUrl).hostname.replace(/^www\./, "")) || "";
  const pageHost = new URL(i.pageUrl).hostname.replace(/^www\./, "");
  if (!own || pageHost !== own) throw new Error(`the page must be on their own site (${own || "unknown"}), not ${pageHost}: directories and social media do not count`);
  const page = await safeGet(i.pageUrl, deps);
  const fetchedAt = i.now.toISOString();
  return {
    leadId: lead.id,
    email: i.email.trim(),
    basis: i.basis,
    pageUrl: i.pageUrl,
    seenAt: fetchedAt,
    noRefusalStatement: true,
    pageCheck: { fetchedAt, addressShown: page.status < 400 && addressShown(page.html, i.email), refusalPhrase: refusalPhrase(page.html) },
    by: i.by,
  };
}

export function queueColdEmail(store: LeadStore, lead: Lead, sender: Sender, contact: ContactEvidence, step: 0 | 1 | 2, by: string, now: Date, firstSentAt?: string) {
  const hold = !lead.site.identity.name || GENERIC_NAME.test(lead.site.identity.name.trim()) ? "no usable business name on their own website" : undefined;
  const { draft, signal } = buildColdEmail(lead, { sender, businessName: lead.site.identity.name ?? "there", contact, step, firstSentAt });
  const stepKey = step === 0 ? "email" : step === 1 ? "followup1" : "followup2";
  return enqueue(store, { leadId: lead.id, step: stepKey, template: COLD_TEMPLATE, draft, signal: signal.id, hold }, by, now);
}

/** Queues a first email for each graded lead with an evidenced address (skips closed businesses). Returns log lines. */
export async function queueFirstEmails(store: LeadStore, sender: Sender, who: string, now: Date): Promise<string[]> {
  const log: string[] = [];
  const queued = new Set(store.queue().map((q) => q.key));
  for (const lead of store.leads()) {
    const contact = store.contacts(lead.id).at(-1);
    if (!contact || queued.has(`${lead.id}:email`) || lead.score.grade === "D" || isSuppressed(store, lead.id)) continue;
    const status = await placeStatus(lead.placeId);
    if (status && status !== "OPERATIONAL") {
      log.push(`skip ${lead.code}: Google lists it as ${status}`);
      continue;
    }
    const item = queueColdEmail(store, lead, sender, contact, 0, who, now);
    log.push(`queued ${item.key}${item.hold ? ` (HELD: ${item.hold})` : ""}`);
  }
  return log;
}

/** Queues the day +3 and day +8 follow-ups that are due (none after a reply, bounce or opt-out). */
export function queueFollowups(store: LeadStore, sender: Sender, who: string, now: Date): string[] {
  const log: string[] = [];
  for (const t of dueTouches(store, now).due.filter((x) => x.step === "followup1" || x.step === "followup2")) {
    const lead = store.getLead(t.leadId);
    const contact = store.contacts(t.leadId).at(-1);
    const first = store.events(t.leadId).find((e) => e.type === "email_sent" && e.step === "email");
    if (!lead || !contact || !first || isSuppressed(store, t.leadId) || store.queue().some((q) => q.key === t.key)) continue;
    const item = queueColdEmail(store, lead, sender, contact, t.step === "followup1" ? 1 : 2, who, now, first.at);
    log.push(`queued ${item.key}`);
  }
  return log;
}

/**
 * Runs the collector on up to `limit` graded leads that have no address yet and
 * were not tried before. Evidence goes to the CRM first; only then is the
 * address recorded locally for the queue. Returns log lines.
 */
export async function collectAddresses(store: LeadStore, now: Date, limit: number, deps: FetchDeps = defaultDeps, write?: EvidenceWriter, policyLive: () => Promise<void> = assertCollectionPolicyLive): Promise<string[]> {
  const log: string[] = [];
  await policyLive();
  const tried = new Set(store.events().filter((e) => e.type === "collect").map((e) => e.leadId));
  const todo = store.leads().filter((l) => !store.contacts(l.id).length && !tried.has(l.id) && l.score.grade !== "D" && l.site.status === "own" && !isSuppressed(store, l.id)).slice(0, limit);
  for (const lead of todo) {
    const r = await collectAddress(lead, deps, () => now);
    const at = now.toISOString();
    if (!r.ok) {
      const reason = r.refusal ? `${r.skip}: "${r.refusal}"` : r.skip;
      store.appendEvent({ type: "collect", leadId: lead.id, at, accepted: false, reason, by: COLLECTOR_VERSION });
      log.push(`skip ${lead.code}: ${reason}`);
      continue;
    }
    try {
      await recordEvidence(r.evidence, COLLECTOR_VERSION, write);
      store.addContact(r.evidence);
      store.appendEvent({ type: "collect", leadId: lead.id, at, accepted: true, reason: r.evidence.auto!.rule, by: COLLECTOR_VERSION });
      log.push(`address for ${lead.code} (${r.evidence.auto!.rule})`);
    } catch (err) {
      // No evidence in the CRM: not accepted, and not marked as tried, so it is retried later.
      log.push(`not accepted for ${lead.code}: ${(err as Error).message}`);
    }
  }
  return log;
}

/**
 * Posted letters and calls are OFF (owner, 10 Dec 2026: no letters, "I will
 * not cold call"). The code stays so the owner can reverse it: set
 * LEADGEN_OPT_IN=letters and/or calls to use those commands again.
 */
export function requireOptIn(what: "letters" | "calls"): void {
  const on = (process.env.LEADGEN_OPT_IN ?? "").split(",").map((s) => s.trim().toLowerCase());
  if (!on.includes(what)) throw new Error(`${what} are switched off (owner decision 10 Dec 2026). First contact is email. To use ${what} again, set LEADGEN_OPT_IN=${what}.`);
}

// ---------- CLI

function need<T>(v: T | undefined, what: string): T {
  if (v === undefined || v === "") throw new Error(`missing ${what}`);
  return v;
}

/** The redacting console is installed once per process (nested runs reuse it). */
let redacting = false;

/** A manual suppression: the CRM Suppression table and, when INSTANTLY_API_KEY is set, Instantly's blocklist and campaigns too. Never throws; failures open an incident. */
async function suppressAnywhere(store: LeadStore, id: string, reason: string, now: Date, who: string): Promise<string[]> {
  const targets: SuppressTargets = { crm: syncSuppression };
  const lines = await suppressEverywhere(store, id, reason, now, who, targets);
  const key = process.env.INSTANTLY_API_KEY;
  if (key) lines.push(...(await ensureProviderSuppression(store, providerConfig(), instantlyClient({ apiKey: key }), now, who)));
  return lines;
}

async function main(argv: string[]) {
  // The owner's local .env (UNSUBSCRIBE_SECRET, GOOGLE_PLACES_API_KEY, the CRM vars). Values already set win.
  if (existsSync(".env")) process.loadEnvFile(".env");
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      today: { type: "string" },
      trade: { type: "string" },
      corridor: { type: "string" },
      by: { type: "string" },
      note: { type: "string" },
      file: { type: "string" },
      result: { type: "string" },
      channel: { type: "string" },
      granted: { type: "string" },
      words: { type: "string" },
      "on-register": { type: "string" },
      "no-pdf": { type: "boolean", default: false },
      confirmed: { type: "boolean", default: false },
      reason: { type: "string" },
      step: { type: "string" },
      email: { type: "string" },
      page: { type: "string" },
      basis: { type: "string" },
      "no-refusal-statement": { type: "boolean", default: false },
      limit: { type: "string" },
      store: { type: "string" },
      name: { type: "string" },
      accounts: { type: "string" },
      daily: { type: "string" },
      start: { type: "string" },
      out: { type: "string" },
    },
  });
  const [cmd, sub, arg] = positionals;
  const now = values.today ? new Date(`${values.today}T10:00:00+11:00`) : new Date();
  const by = () => {
    const b = need(values.by, "--by (the real person doing this, e.g. Basem)");
    if (/^(dry-run|bot|agent|claude|michael)$/i.test(b)) throw new Error(`--by must be a real person, not "${b}"`);
    return b;
  };

  if (cmd === "dry-run") {
    await dryRun({ now, pdf: !values["no-pdf"] });
    return;
  }
  const useCrm = values.store === "crm" || process.env.LEADGEN_STORE === "crm";
  let opened: LeadStore | undefined;
  if (publicLogs() && !redacting) {
    redacting = true;
    installRedactingConsole(() => (opened ? opened.leads().flatMap((l) => [l.site.identity.name ?? "", ...opened!.contacts(l.id).map((c) => c.email)]) : []));
  }
  const session = useCrm ? await openCrmStore() : undefined;
  const store = session?.store ?? new LeadStore();
  opened = store;
  try {
    await runCommand(store, session);
  } finally {
    // Write what this run changed, even when it stopped part-way (a send attempt must never be lost).
    await session?.flush();
  }
  return;

  async function runCommand(store: LeadStore, session: CrmSession | undefined): Promise<void> {
  switch (cmd) {
    case "discover": {
      const trade = need(values.trade, "--trade solar|hvac") as Trade;
      const corridor = need(values.corridor, `--corridor ${Object.keys(ICP.corridors).join("|")}`) as Corridor;
      if (!ICP.trades[trade] || !ICP.corridors[corridor]) throw new Error("unknown trade or corridor (see ops/icp.md)");
      const found = await placesSearch(trade, corridor);
      let kept = 0;
      for (const c of found) {
        const { lead, disqualified } = await assess(c, defaultDeps, store, now);
        console.log(`  ${lead.code}  ${disqualified ? `skip: ${disqualified}` : lead.score.reason}`);
        if (disqualified) continue;
        const prior = store.getLead(lead.id);
        store.upsertLead(prior ? { ...lead, createdAt: prior.createdAt } : lead);
        kept++;
      }
      store.save();
      console.log(`${found.length} found, ${kept} stored (placeId and our own site findings only).`);
      return;
    }
    case "contact": {
      if (sub !== "add") throw new Error("usage: contact add LEAD_ID --email ... --page ... --basis owner|role --no-refusal-statement --by Basem");
      const id = need(arg, "LEAD_ID");
      const lead = store.getLead(id);
      if (!lead) throw new Error(`no lead ${id}`);
      const c = await checkContact(lead, {
        email: need(values.email, "--email (copied by hand from their site)"),
        pageUrl: need(values.page, "--page (the page on their own site where the address is shown)"),
        basis: need(values.basis, "--basis owner|role") as "owner" | "role",
        noRefusalStatement: values["no-refusal-statement"],
        by: by(),
        now,
      }, defaultDeps);
      store.addContact(c);
      console.log(`evidence recorded for ${id} (${c.basis}, ${c.pageUrl}).`);
      return;
    }
    case "emails": {
      const sender = realSender();
      if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE (GitHub Actions secret, or .env locally; SENDER_POSTAL_ADDRESS is optional). Use dry-run until then.`);
      for (const line of await queueFirstEmails(store, sender, by(), now)) console.log(`  ${line}`);
      return;
    }
    case "followups": {
      const sender = realSender();
      if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE (GitHub Actions secret, or .env locally; SENDER_POSTAL_ADDRESS is optional). Use dry-run until then.`);
      for (const line of queueFollowups(store, sender, by(), now)) console.log(`  ${line}`);
      return;
    }
    case "collect": {
      const limit = Number(values.limit ?? 20);
      for (const line of await collectAddresses(store, now, Number.isInteger(limit) && limit > 0 ? limit : 20)) console.log(`  ${line}`);
      return;
    }
    case "outreach": {
      const action = sub ?? "status";
      const cfg = outreachConfig();
      if (action === "approve-batch") {
        const who = by();
        if (/^outreach$/i.test(who)) throw new Error("approve-batch needs a real person's name (--by, or the workflow's 'by' box)");
        const r = await ownerApprovesToday(store, who, now);
        console.log(`${r.approved.length} approved${r.failed.length ? `, ${r.failed.length} not approved:\n  ${r.failed.join("\n  ")}` : ""}`);
        return;
      }
      if (action === "discover") {
        const areas = (process.env.LEADGEN_AREAS || Object.keys(ICP.corridors).join(",")).split(",").map((s) => s.trim()).filter(Boolean) as Corridor[];
        const trades = (process.env.LEADGEN_TRADES || Object.keys(ICP.trades).join(",")).split(",").map((s) => s.trim()).filter(Boolean) as Trade[];
        for (const trade of trades) for (const corridor of areas) await main(["discover", "--trade", trade, "--corridor", corridor, ...(session ? ["--store", "crm"] : [])]);
        return;
      }
      if (action === "status") {
        console.log(`mode ${cfg.mode}; daily cap ${cfg.dailyCap}; weekly cap ${weeklyCap()}; batch days ${cfg.batchDays}; sender ${cfg.smtp.user || "(OUTREACH_SMTP_USER not set)"}; domain ${cfg.domain || "?"}; DKIM selector ${cfg.dkimSelector || "(not set)"}`);
        return;
      }
      if (action === "setup-campaign") {
        // Run once by Basem on his own computer with INSTANTLY_API_KEY in .env: creates a campaign with the safe settings (paused until a tick activates it).
        const client = instantlyClient({ apiKey: need(process.env.INSTANTLY_API_KEY, "INSTANTLY_API_KEY in .env") });
        const accounts = need(values.accounts, "--accounts a@domain1,b@domain2 (the warmed outreach mailboxes)").split(",").map((x) => x.trim()).filter(Boolean);
        const r = await client.createCampaign(campaignBody({ name: need(values.name, "--name"), accounts, dailyLimit: Number(values.daily ?? 20), startDate: need(values.start, "--start YYYY-MM-DD") }));
        console.log(`created campaign ${r.id}. Set it as the GitHub variable INSTANTLY_CAMPAIGN_B (or _A for Tier A).`);
        return;
      }
      if (action === "cleanup") {
        for (const line of await weeklyCleanup(providerConfig(), instantlyClient({ apiKey: need(process.env.INSTANTLY_API_KEY, "INSTANTLY_API_KEY") }))) console.log(`  ${line}`);
        return;
      }
      if (action === "weekly") {
        // The weekly summary and the CRM CSV go to NOTIFY_TO by email; nothing is printed (public logs).
        const { notifyFounder } = await import("../../src/lib/notify");
        const csv = toCsv(exportRows(store));
        const sample = spotCheckSample(store, now);
        const text = `${weeklySummary(store, now)}\n\nSpot-check these 5 sent emails this week (npm run leads -- queue show KEY):\n${sample.map((k) => `  ${k}`).join("\n") || "  (none sent)"}`;
        const ok = await mailCsv(`Outreach weekly ${sydneyToday(now)}`, text, csv);
        if (!ok) await notifyFounder(`Outreach weekly ${sydneyToday(now)}`, `${text}\n\n(The CRM CSV could not be attached: run npm run leads -- export --out crm.csv locally.)`);
        console.log(`weekly summary sent (${exportRows(store).length} rows)`);
        return;
      }
      if (action === "tick" && process.env.INSTANTLY_API_KEY) {
        // Sending through Instantly (provider.ts). The SMTP path below stays for a single own mailbox.
        const sender = realSender();
        if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE.`);
        const pcfg = providerConfig();
        const rd = await realDeps(cfg);
        const { unsubscribeConfigured, createUnsubscribeToken, unsubscribePageUrl } = await import("../../src/lib/unsubscribe");
        const deps: ProviderDeps = {
          client: instantlyClient({ apiKey: process.env.INSTANTLY_API_KEY }),
          assertNotSuppressed,
          listSuppressed: async () => {
            const crm = await import("../../src/lib/store");
            const rows = await crm.listRecordsStrict<{ Email?: string }>(crm.TABLES.suppression());
            return rows.map((r) => String(r.fields.Email ?? "").trim().toLowerCase()).filter(Boolean);
          },
          assertPolicyLive: () => assertPolicyLive(),
          unsubscribeUrl: (email) => {
            if (!unsubscribeConfigured()) throw new Error("UNSUBSCRIBE_SECRET is not set, so the emails cannot carry a working unsubscribe link");
            return unsubscribePageUrl(createUnsubscribeToken(email));
          },
          crmSuppress: syncSuppression,
          dnsOk: rd.dnsOk,
          notify: rd.notify,
          ...(session ? { persist: () => session.flush() } : {}),
          fetch: defaultDeps,
        };
        const queueDue = async (ledger: SpendLedger) => {
          const collected = await collectAddresses(store, new Date(), 5).catch((err: Error) => [`collector: ${err.message}`]);
          const model = process.env.FREELLMAPI_BASE_URL || process.env.ANTHROPIC_API_KEY;
          const transport = model ? realTransport() : undefined;
          const route = transport ? (o: RouteOpts) => routeLlm({ ...o, transport, ledger, alert: (subject, text) => rd.notify(subject, text), stopAt: "sonnet" }) : undefined;
          const operational = async (placeId: string) => {
            const st = await placeStatus(placeId);
            return !st || st === "OPERATIONAL";
          };
          return [...collected, ...(await queueSequences(store, sender, "outreach", new Date(), { ...(route ? { route } : {}), operational }))];
        };
        const r = await providerTick(store, pcfg, deps, outreachStateIO, new Date(), queueDue);
        console.log(`${new Date().toISOString()}  ${r.status}${r.uploaded.length ? `\n  uploaded ${r.uploaded.join(", ")}` : ""}${r.log.length ? `\n  ${r.log.join("\n  ")}` : ""}`);
        return;
      }
      if (action !== "tick" && action !== "loop") throw new Error("usage: outreach status|discover|approve-batch|tick|loop|weekly|cleanup|setup-campaign");
      if (action === "loop" && process.env.INSTANTLY_API_KEY) throw new Error("INSTANTLY_API_KEY is set: run outreach tick on a schedule; the Instantly path has no loop");
      const sender = realSender();
      if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE (GitHub Actions secret, or .env locally; SENDER_POSTAL_ADDRESS is optional). Use dry-run until then.`);
      if (session && action === "loop") throw new Error("with --store crm, run `outreach tick` on a schedule (one tick per run)");
      const deps = { ...(await realDeps(cfg)), ...(session ? { persist: () => session.flush() } : {}) };
      const queueDue = async () => {
        // A refusal to collect (e.g. the Privacy Policy is not updated yet) must not stop sends to addresses already evidenced.
        const collected = await collectAddresses(store, new Date(), 5).catch((err: Error) => [`collector: ${err.message}`]);
        return [...collected, ...(await queueFirstEmails(store, sender, "outreach", new Date())), ...queueFollowups(store, sender, "outreach", new Date())];
      };
      for (;;) {
        try {
          const r = await tick(store, cfg, deps, new Date(), queueDue);
          console.log(`${new Date().toISOString()}  ${r.status}${r.sent ? ` ${r.sent}` : ""}${r.inbox.length ? `\n  ${r.inbox.join("\n  ")}` : ""}`);
        } catch (err) {
          // Fail closed for this run only (nothing was sent); try again next minute.
          console.error(`${new Date().toISOString()}  stopped this run: ${(err as Error).message}`);
          if (action === "tick") throw err;
        }
        if (action === "tick") return;
        await new Promise((res) => setTimeout(res, 60_000));
      }
    }
    case "send": {
      const key = need(sub, "queue item KEY");
      const q = store.queue().find((x) => x.key === key);
      if (!q || !["email", "followup1", "followup2"].includes(q.step)) throw new Error(`no email ${key}`);
      if (q.status !== "approved" && q.status !== "printed") throw new Error(`${key} is ${q.status}; approve it first`);
      if (isSuppressed(store, q.leadId)) throw new Error(`${q.leadId} is suppressed`);
      const ready = await readyToSend(q.draft);
      console.log(ready.text);
      console.log(`\nOpen in your mail app: ${ready.mailto}`);
      console.log(`\nNothing was sent. After you send it from your mailbox: npm run leads -- queue posted ${key} --by Basem`);
      return;
    }
    case "letters": {
      requireOptIn("letters");
      const sender = realSender();
      if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE (GitHub Actions secret, or .env locally; SENDER_POSTAL_ADDRESS is optional). Use dry-run until then.`);
      const who = by();
      const queued = new Set(store.queue().map((q) => q.key));
      for (const lead of store.leads()) {
        if (queued.has(`${lead.id}:letter`) || lead.score.grade === "D" || isSuppressed(store, lead.id)) continue;
        // Places data is refetched at letter time, used, and not kept: skip closed businesses.
        const status = await placeStatus(lead.placeId);
        if (status && status !== "OPERATIONAL") {
          console.log(`  skip ${lead.code}: Google lists it as ${status}`);
          continue;
        }
        const item = queueLetter(store, lead, sender, who, now);
        console.log(`  queued ${item.key}${item.hold ? ` (HELD: ${item.hold})` : ""}`);
      }
      return;
    }
    case "queue": {
      const action = sub ?? "list";
      if (action === "list") {
        for (const q of store.queue()) console.log(`${q.key}  ${q.status}${q.hold ? "  HELD" : ""}  ${q.signal ?? ""}`);
        return;
      }
      if (action === "next") {
        const n = next(store);
        console.log(n ? `${n.key}\n\n${n.draft}` : "Nothing waiting for review.");
        return;
      }
      const key = need(arg, "queue item KEY");
      if (action === "show") {
        const q = store.queue().find((x) => x.key === key);
        console.log(q ? JSON.stringify(q, null, 2) : `no item ${key}`);
        return;
      }
      if (action === "edit") {
        edit(store, key, readFileSync(need(values.file, "--file <edited draft.md>"), "utf8"), by(), now);
        console.log(`${key} edited`);
        return;
      }
      const to: Record<string, QueueStatus> = { approve: "approved", reject: "rejected", printed: "printed", posted: "posted", cancel: "cancelled", reopen: "pending_review" };
      if (!to[action]) throw new Error(`unknown queue action ${action}`);
      const item = store.queue().find((x) => x.key === key);
      if (to[action] === "posted" && item && item.step !== "letter" && item.step !== "call") await assertPolicyLive();
      await gatedTransition(store, key, to[action], by(), now, { note: values.note, confirmed: values.confirmed });
      console.log(`${key} → ${to[action]}`);
      return;
    }
    case "render": {
      requireOptIn("letters");
      const key = need(sub, "queue item KEY");
      const q = store.queue().find((x) => x.key === key);
      if (!q || q.step !== "letter") throw new Error(`no letter ${key}`);
      const lead = store.getLead(q.leadId)!;
      const lint = await lintBatch([{ path: `${key}.md`, raw: q.draft }], { today: sydneyToday(now) });
      if (!lint.ok) throw new Error(`outreach:lint failed; not rendered:\n${formatReport(lint)}`);
      const banner = q.status === "approved" || q.status === "printed" ? undefined : `NOT APPROVED (${q.status})`;
      const dir = join(storeDir(), "print");
      mkdirSync(dir, { recursive: true });
      const pdfPath = join(dir, `${lead.code}-letter.pdf`);
      await toPdfs([{ html: await printHtml(q.draft, { code: lead.code, banner, title: `Letter ${lead.code}` }), pdfPath }]);
      console.log(pdfPath);
      return;
    }
    case "wash": {
      requireOptIn("calls");
      const id = need(sub, "LEAD_ID");
      const on = need(values["on-register"], "--on-register yes|no");
      store.appendEvent({ type: "dnc_wash", leadId: id, at: now.toISOString(), onRegister: on === "yes", by: by() });
      console.log(`wash recorded for ${id}: ${on === "yes" ? "ON the register, do not call" : "not on the register"}`);
      return;
    }
    case "callcard": {
      requireOptIn("calls");
      const id = need(sub, "LEAD_ID");
      const lead = store.getLead(id);
      if (!lead) throw new Error(`no lead ${id}`);
      const w = latestWash(store, id, now);
      if (!w) throw new Error(`no Do Not Call Register wash in the last ${DNC_MAX_AGE_DAYS} days for ${id}. Wash first.`);
      if (w.type === "dnc_wash" && w.onRegister) throw new Error(`${id} is on the Do Not Call Register. Do not call.`);
      const sender = realSender();
      if (!sender) throw new Error(`the real sender is not ready (${senderProblems().join("; ")}). Set SENDER_PHONE (GitHub Actions secret, or .env locally; SENDER_POSTAL_ADDRESS is optional). Use dry-run until then.`);
      if (!callingHoursOk(now)) console.warn("Outside calling hours now (9am-8pm weekdays, 9am-5pm Saturday, never Sunday or a national public holiday). Do not call until then.");
      console.log(buildCallCard(lead, { sender, businessName: lead.site.identity.name ?? lead.code, dncWashedAt: w.at.slice(0, 10) }));
      return;
    }
    case "outcome": {
      const id = need(sub, "LEAD_ID");
      recordCall(store, { leadId: id, result: need(values.result, "--result") as CallResult, note: values.note, by: by() }, now);
      console.log(`call recorded for ${id}${isSuppressed(store, id) ? " (SUPPRESSED: nothing more goes to them)" : ""}`);
      if (isSuppressed(store, id)) for (const line of await suppressAnywhere(store, id, "opted out on a call", now, by())) console.log(line);
      return;
    }
    case "consent": {
      const id = need(sub, "LEAD_ID");
      recordConsent(store, { leadId: id, channel: need(values.channel, "--channel") as "email", granted: values.granted === "yes", words: need(values.words, "--words (their words)"), by: by() }, now);
      console.log(`consent recorded for ${id}. This is for EXPRESS consent only (a clear yes on a call, or a reply asking for more). Only then put their address on the Leads row with ConsentMarketing ticked; never for an address that was only copied from their website.`);
      return;
    }
    case "suppress": {
      const id = need(sub, "LEAD_ID");
      const who = by();
      const reason = need(values.reason, "--reason");
      store.appendEvent({ type: "suppress", leadId: id, at: now.toISOString(), reason, dueBy: addBusinessDays(now, 2).toISOString(), by: who });
      for (const q of store.queue().filter((x) => x.leadId === id && !["posted", "rejected", "cancelled"].includes(x.status))) {
        await gatedTransition(store, q.key, "cancelled", who, now, { note: `suppressed: ${reason}` });
      }
      console.log(`${id} suppressed in the local log.`);
      for (const line of await suppressAnywhere(store, id, reason, now, who)) console.log(line);
      return;
    }
    case "email-sent": {
      const id = need(sub, "LEAD_ID");
      const step = need(values.step, "--step email|followup1|followup2") as "email" | "followup1" | "followup2";
      if (!["email", "followup1", "followup2"].includes(step)) throw new Error("--step must be email, followup1 or followup2");
      if (step === "email" && weeklyLetterCount(store, now) >= weeklyCap()) throw new Error(`weekly cap: ${weeklyCap()} first contacts already sent in the last 7 days`);
      store.appendEvent({ type: "email_sent", leadId: id, at: now.toISOString(), step, by: by() });
      console.log(`${step} recorded for ${id}`);
      return;
    }
    case "answered": {
      // Basem answered a reply (reply SLA, replies.ts).
      const id = need(sub, "LEAD_ID");
      store.appendEvent({ type: "answered", leadId: id, at: now.toISOString(), by: by() });
      const late = replySla(store, now).filter((r) => r.breached && !r.answeredAt);
      console.log(`answered recorded for ${id}.${late.length ? ` Still waiting over ${REPLY_SLA_HOURS} business hours: ${late.map((r) => store.getLead(r.leadId)?.code ?? r.leadId).join(", ")}` : ""}`);
      return;
    }
    case "incident": {
      // incident list | incident close SCOPE --by Basem --note "what was fixed"
      if (sub === "close") {
        const scope = need(arg, "SCOPE (all, sync, upload, ...)");
        const who = by();
        store.appendEvent({ type: "incident", leadId: "-", at: now.toISOString(), scope, open: false, detail: values.note ?? "closed", by: who });
        console.log(`incident ${scope} closed by ${who}`);
        return;
      }
      const open = openIncidents(store);
      console.log(open.length ? open.map((i) => `OPEN  ${i.scope}  ${i.at}  ${i.detail}`).join("\n") : "no open incidents");
      return;
    }
    case "export": {
      // Local only: the CRM as CSV for a spreadsheet. Holds business addresses: never commit it.
      const out = need(values.out, "--out FILE.csv (outside the repo, or a gitignored path)");
      writeFileSync(out, toCsv(exportRows(store)));
      console.log(`${exportRows(store).length} rows written to ${out}`);
      return;
    }
    case "due": {
      const { due, blocked } = dueTouches(store, now);
      for (const t of due) console.log(`DUE      ${t.key}  ${t.reason}`);
      for (const t of blocked) console.log(`BLOCKED  ${t.key}  ${t.reason}`);
      return;
    }
    case "held": {
      const h = heldShare(store);
      console.log(`${h.held} of ${h.total} letters held (${Math.round(h.share * 100)}%): no postal address or name on the installer's own site.`);
      return;
    }
    case "funnel-import": {
      // Read-only, a few calls: Leads rows that carry a prospect code. No email address is copied.
      const { listRecords, isConfigured, AIRTABLE } = await import("../../src/lib/airtable");
      if (!isConfigured()) throw new Error("AIRTABLE_API_KEY and AIRTABLE_BASE_ID are needed to read the Leads table");
      // No formula string: read three fields and filter here, so a CRM backend swap stays inside src/lib/airtable.ts.
      const rows = (await listRecords<{ Code?: string; BookedAt?: string; Status?: string }>(AIRTABLE.tables.leads(), { fields: ["Code", "BookedAt", "Status"] })).filter((r) => r.fields.Code);
      const byCode = new Map(store.leads().map((l) => [l.code, l.id]));
      let added = 0;
      for (const r of rows) {
        const id = byCode.get((r.fields.Code ?? "").toUpperCase());
        if (!id) continue;
        const have = new Set(store.events(id).map((e) => e.type));
        const at = r.createdTime ?? now.toISOString();
        if (!have.has("scorecard")) (store.appendEvent({ type: "scorecard", leadId: id, at }), added++);
        if (r.fields.BookedAt && !have.has("booked")) (store.appendEvent({ type: "booked", leadId: id, at: r.fields.BookedAt }), added++);
        if (r.fields.Status === "won" && !have.has("paid")) (store.appendEvent({ type: "paid", leadId: id, at: now.toISOString() }), added++);
      }
      console.log(`${rows.length} coded Leads rows read, ${added} funnel events added.`);
      return;
    }
    case "list": {
      // Read-only: the lead id to use in other commands, and the site to open to find the address by hand.
      for (const l of store.leads()) {
        const has = store.contacts(l.id).length ? "address recorded" : "no address yet";
        const off = isSuppressed(store, l.id) ? "  SUPPRESSED" : "";
        console.log(`${l.id}  ${l.code}  ${l.score.grade}  ${l.trade}/${l.corridor}  ${l.site.finalUrl ?? "(no site)"}  ${has}${off}`);
      }
      return;
    }
    case "funnel":
      console.log(formatFunnel(funnel(store)));
      return;
    default:
      console.log(readFileSync(join(process.cwd(), "pipeline/leadgen/cli.ts"), "utf8").match(/\/\*\*([\s\S]*?)\*\//)?.[1].replace(/^ \* ?/gm, "") ?? "");
  }
  }
}

// Works whether package.json is CommonJS or "type": "module" (no require.main).
if (/(?:^|[\\/])cli\.ts$/.test(process.argv[1] ?? "")) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(`Error: ${(err as Error).message}`);
    process.exitCode = 1;
  });
}

/** Emails the weekly summary with the CRM CSV attached to NOTIFY_TO through Zoho (src/lib/notify settings). false when not configured. */
async function mailCsv(subject: string, text: string, csv: string): Promise<boolean> {
  const pass = process.env.ZOHO_SMTP_PASS;
  if (!pass) return false;
  const nodemailer = (await import("nodemailer")).default;
  const user = process.env.ZOHO_SMTP_USER || process.env.NOTIFY_FROM || "admin@growvera.com.au";
  const t = nodemailer.createTransport({ host: process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au", port: Number(process.env.ZOHO_SMTP_PORT || 465), secure: true, auth: { user, pass } });
  await t.sendMail({ from: user, to: process.env.NOTIFY_TO || "admin@growvera.com.au", subject, text, attachments: [{ filename: `growvera-crm-${subject.slice(-10)}.csv`, content: csv, contentType: "text/csv" }] });
  return true;
}
