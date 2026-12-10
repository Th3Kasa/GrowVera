/**
 * Lead generation CLI (docs/growth/PLAN.md). The system never posts, calls or
 * emails anyone: it prepares, and the founder acts and records the outcome.
 *
 *   npm run leads -- dry-run [--today YYYY-MM-DD]          offline batch of 20 from fixtures
 *   npm run leads -- discover --trade solar --corridor penrith   live Places pull (needs GOOGLE_PLACES_API_KEY)
 *   npm run leads -- letters --by Basem                    queue letters for graded leads
 *   npm run leads -- queue [list|next|show|approve|reject|edit|printed|posted|cancel] [KEY] --by Basem
 *        approve needs --confirmed: you opened their site on a phone and the finding is still true
 *   npm run leads -- suppress LEAD_ID --reason "asked by post not to write" --by Basem
 *   npm run leads -- email-sent LEAD_ID --step email|followup1|followup2 --by Basem
 *   npm run leads -- render KEY                            PDF of one approved letter
 *   npm run leads -- wash LEAD_ID --on-register no --by Basem    record a Do Not Call Register wash
 *   npm run leads -- callcard LEAD_ID --by Basem           call card (needs a fresh wash)
 *   npm run leads -- outcome LEAD_ID --result yes|not_now|no|wrong_number|do_not_contact [--note "..."] --by Basem
 *   npm run leads -- consent LEAD_ID --channel email --granted yes --words "..." --by Basem
 *   npm run leads -- funnel-import                          read Scorecard requests with a letter code from Airtable Leads (1-2 API calls)
 *   npm run leads -- due | funnel | held
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { formatReport, lintBatch, sydneyToday } from "../../lib/outreachLint";
import { CODE_ALPHABET, CODE_LENGTH } from "../cells/prospects";
import { candidates as fixtureCandidates, fixtureDeps } from "./fixtures";
import { defaultDeps, type FetchDeps } from "./fetchSafe";
import { formatFunnel, funnel } from "./funnel";
import { ICP } from "./icp";
import { buildCallCard, buildLetter, DRY_RUN_SENDER, GENERIC_NAME, LETTER_TEMPLATE, printHtml, realSender, toPdfs, type Sender } from "./letters";
import { recordCall, recordConsent, isSuppressed } from "./outcomes";
import { edit, enqueue, gatedTransition, next } from "./queue";
import { addBusinessDays, callingHoursOk, dueTouches, heldShare, DNC_MAX_AGE_DAYS } from "./schedule";
import { scoreLead } from "./score";
import { checkSite } from "./siteCheck";
import { LeadStore, STORE_DIR } from "./store";
import type { Candidate, CallResult, Corridor, Lead, QueueStatus, Trade } from "./types";

export const DRY_RUN_DIR = join(STORE_DIR, "dry-run");
export const DRY_RUN_BANNER = "DRY RUN - SAMPLE SENDER - DO NOT POST";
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
  rmSync(DRY_RUN_DIR, { recursive: true, force: true });
  const store = new LeadStore(join(DRY_RUN_DIR, "store"));
  const batch = join(DRY_RUN_DIR, `batch-${day}`);
  for (const d of ["letters", "callcards"]) mkdirSync(join(batch, d), { recursive: true });
  const deps = fixtureDeps();
  const by = "dry-run";

  const rows: string[] = [];
  const assessed: Lead[] = [];
  for (const c of fixtureCandidates()) {
    if (c.website && !/\.example\/?$/.test(new URL(c.website).hostname + "/") && !/facebook\.com/.test(c.website)) throw new Error(`dry run refuses a non-fixture site: ${c.website}`);
    const { lead, disqualified } = await assess(c, deps, store, now);
    // Fixture names are fictional; the report shows them so the owner can follow the batch.
    rows.push(`| ${c.name} | ${lead.code} | ${lead.site.status} | ${disqualified ? `disqualified: ${disqualified}` : `${lead.score.grade} (${lead.score.total})`} | ${lead.score.reason.replace(/\|/g, "/")} |`);
    if (disqualified) continue;
    store.upsertLead(lead);
    assessed.push(lead);
  }
  store.save();
  const writable = assessed.filter((l) => l.score.grade !== "D").sort((a, b) => b.score.total - a.score.total).slice(0, BATCH_SIZE);

  const jobs: { html: string; pdfPath: string }[] = [];
  for (const lead of writable) {
    const item = queueLetter(store, lead, DRY_RUN_SENDER, by, now);
    const base = `${lead.code}-${item.hold ? "HELD" : "letter"}`;
    writeFileSync(join(batch, "letters", `${base}.md`), item.draft);
    const html = await printHtml(item.draft, { code: lead.code, banner: item.hold ? `${DRY_RUN_BANNER} - HELD` : DRY_RUN_BANNER, title: `Letter ${lead.code}` });
    writeFileSync(join(batch, "letters", `${base}.html`), html);
    jobs.push({ html, pdfPath: join(batch, "letters", `${base}.pdf`) });
    // Fixture wash so the call card can be shown; a real wash is recorded by the founder.
    store.appendEvent({ type: "dnc_wash", leadId: lead.id, at: now.toISOString(), onRegister: false, by });
    const card = buildCallCard(lead, { sender: DRY_RUN_SENDER, businessName: lead.site.identity.name ?? lead.code, dncWashedAt: day });
    writeFileSync(join(batch, "callcards", `${lead.code}-callcard.md`), card);
    const cardHtml = await printHtml(card, { banner: DRY_RUN_BANNER, title: `Call card ${lead.code}` });
    jobs.push({ html: cardHtml, pdfPath: join(batch, "callcards", `${lead.code}-callcard.pdf`) });
  }
  if (opts.pdf !== false) await toPdfs(jobs);

  // Every batch passes outreach:lint (letters and call cards are separate batches: one template each).
  const lintOf = async (dir: string) => {
    const files = writable.map((l) => l.code);
    void files;
    const { readdirSync } = await import("node:fs");
    const drafts = readdirSync(join(batch, dir))
      .filter((f) => f.endsWith(".md"))
      .map((f) => ({ path: relative(process.cwd(), join(batch, dir, f)), raw: readFileSync(join(batch, dir, f), "utf8") }));
    return lintBatch(drafts, { today: day, publicEnginesRaw: "" });
  };
  const lintLetters = await lintOf("letters");
  const lintCards = await lintOf("callcards");

  const held = heldShare(store);
  const queue = store.queue();
  const report = `# Dry-run batch ${day}

Offline, from fictional fixtures (pipeline/leadgen/fixtures). Sample sender (Sam Citizen, 02 5550 1234): every printed page says "${DRY_RUN_BANNER}".
Nothing was posted, called or emailed.

- Candidates assessed: ${fixtureCandidates().length}
- Disqualified: ${fixtureCandidates().length - assessed.length}
- Letters queued: ${queue.length} (cap ${BATCH_SIZE}); held for the owner (no postal address or name on their own site): ${held.held} of ${held.total} (${Math.round(held.share * 100)}%)
- outreach:lint letters: ${lintLetters.ok ? "PASS" : "FAIL"}; call cards: ${lintCards.ok ? "PASS" : "FAIL"}

## Every candidate

| Business (fictional) | Code | Site | Grade | Reason |
|---|---|---|---|---|
${rows.join("\n")}

## Queue

| Key | Status | Signal quoted | Hold |
|---|---|---|---|
${queue.map((q) => `| ${q.key} | ${q.status} | ${q.signal ?? ""} | ${q.hold ?? ""} |`).join("\n")}

## outreach:lint

\`\`\`
${formatReport(lintLetters)}

${formatReport(lintCards)}
\`\`\`
`;
  writeFileSync(join(batch, "REPORT.md"), report);
  log(`Dry run: ${queue.length} letters (${held.held} held) and ${writable.length} call cards in ${batch}`);
  log(`outreach:lint letters ${lintLetters.ok ? "PASS" : "FAIL"}, call cards ${lintCards.ok ? "PASS" : "FAIL"}`);
  return { store, batch, lintLetters, lintCards, queue, held };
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

// ---------- CLI

function need<T>(v: T | undefined, what: string): T {
  if (v === undefined || v === "") throw new Error(`missing ${what}`);
  return v;
}

async function main(argv: string[]) {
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
  const store = new LeadStore();

  switch (cmd) {
    case "discover": {
      const trade = need(values.trade, "--trade solar|hvac") as Trade;
      const corridor = need(values.corridor, "--corridor penrith|blacktown|campbelltown|hills") as Corridor;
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
    case "letters": {
      const sender = realSender();
      if (!sender) throw new Error("the real sender (legal name, phone, postal address) is not recorded in lib/site.ts SENDER yet. Use dry-run until it is.");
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
      await gatedTransition(store, key, to[action], by(), now, { note: values.note, confirmed: values.confirmed });
      console.log(`${key} → ${to[action]}`);
      return;
    }
    case "render": {
      const key = need(sub, "queue item KEY");
      const q = store.queue().find((x) => x.key === key);
      if (!q || q.step !== "letter") throw new Error(`no letter ${key}`);
      const lead = store.getLead(q.leadId)!;
      const lint = await lintBatch([{ path: `${key}.md`, raw: q.draft }], { today: sydneyToday(now) });
      if (!lint.ok) throw new Error(`outreach:lint failed; not rendered:\n${formatReport(lint)}`);
      const banner = q.status === "approved" || q.status === "printed" ? undefined : `NOT APPROVED (${q.status})`;
      const dir = join(STORE_DIR, "print");
      mkdirSync(dir, { recursive: true });
      const pdfPath = join(dir, `${lead.code}-letter.pdf`);
      await toPdfs([{ html: await printHtml(q.draft, { code: lead.code, banner, title: `Letter ${lead.code}` }), pdfPath }]);
      console.log(pdfPath);
      return;
    }
    case "wash": {
      const id = need(sub, "LEAD_ID");
      const on = need(values["on-register"], "--on-register yes|no");
      store.appendEvent({ type: "dnc_wash", leadId: id, at: now.toISOString(), onRegister: on === "yes", by: by() });
      console.log(`wash recorded for ${id}: ${on === "yes" ? "ON the register, do not call" : "not on the register"}`);
      return;
    }
    case "callcard": {
      const id = need(sub, "LEAD_ID");
      const lead = store.getLead(id);
      if (!lead) throw new Error(`no lead ${id}`);
      const w = latestWash(store, id, now);
      if (!w) throw new Error(`no Do Not Call Register wash in the last ${DNC_MAX_AGE_DAYS} days for ${id}. Wash first.`);
      if (w.type === "dnc_wash" && w.onRegister) throw new Error(`${id} is on the Do Not Call Register. Do not call.`);
      const sender = realSender();
      if (!sender) throw new Error("record the real sender in lib/site.ts SENDER first");
      if (!callingHoursOk(now)) console.warn("Outside calling hours now (9am-8pm weekdays, 9am-5pm Saturday, never Sunday or a national public holiday). Do not call until then.");
      console.log(buildCallCard(lead, { sender, businessName: lead.site.identity.name ?? lead.code, dncWashedAt: w.at.slice(0, 10) }));
      return;
    }
    case "outcome": {
      const id = need(sub, "LEAD_ID");
      recordCall(store, { leadId: id, result: need(values.result, "--result") as CallResult, note: values.note, by: by() }, now);
      console.log(`call recorded for ${id}${isSuppressed(store, id) ? " (SUPPRESSED: nothing more goes to them)" : ""}`);
      return;
    }
    case "consent": {
      const id = need(sub, "LEAD_ID");
      recordConsent(store, { leadId: id, channel: need(values.channel, "--channel") as "email", granted: values.granted === "yes", words: need(values.words, "--words (their words)"), by: by() }, now);
      console.log(`consent recorded for ${id}. Put the email address on their Leads row with ConsentMarketing ticked; it is never kept in this store.`);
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
      console.log(`${id} suppressed. If they are also in the Airtable Leads or Suppression table, add them there too.`);
      return;
    }
    case "email-sent": {
      const id = need(sub, "LEAD_ID");
      const step = need(values.step, "--step email|followup1|followup2") as "email" | "followup1" | "followup2";
      if (!["email", "followup1", "followup2"].includes(step)) throw new Error("--step must be email, followup1 or followup2");
      store.appendEvent({ type: "email_sent", leadId: id, at: now.toISOString(), step, by: by() });
      console.log(`${step} recorded for ${id}`);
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
      const { listRecords, isConfigured, AIRTABLE } = await import("../../lib/airtable");
      if (!isConfigured()) throw new Error("AIRTABLE_API_KEY and AIRTABLE_BASE_ID are needed to read the Leads table");
      const rows = await listRecords<{ Code?: string; BookedAt?: string; Status?: string }>(AIRTABLE.tables.leads(), { filterByFormula: "{Code} != ''", fields: ["Code", "BookedAt", "Status"] });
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
    case "funnel":
      console.log(formatFunnel(funnel(store)));
      return;
    default:
      console.log(readFileSync(__filename, "utf8").match(/\/\*\*([\s\S]*?)\*\//)?.[1].replace(/^ \* ?/gm, "") ?? "");
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(`Error: ${(err as Error).message}`);
    process.exitCode = 1;
  });
}
