/**
 * Local JSON store for the lead pipeline (docs/growth/PLAN.md, architecture decision 1).
 *
 * Files under storeDir() (git-ignored):
 *   leads.json    Lead[]           rewritten atomically
 *   queue.json    QueueItem[]      rewritten atomically
 *   events.jsonl  LeadEvent, one per line, append-only
 *
 * Every write passes assertNoEmail (Spam Act Part 3: we never store
 * installers' email addresses).
 */

import fs from "node:fs";
import path from "node:path";
import type { ContactEvidence, Lead, LeadEvent, QueueItem, Step } from "./types";

const EMAIL_STEPS: ReadonlySet<Step> = new Set(["email", "followup1", "followup2"]);

/** Read at call time, so tests can point it at a temp folder after imports. */
export function storeDir(): string {
  return process.env.LEADGEN_DIR || "pipeline/.leadgen";
}

const KEY_EMAIL = /e[\s_-]*mail/i;
const VALUE_EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi;
/** GrowVera's own addresses (the sender block on every letter) are not prospect data. */
const OWN_DOMAIN = /@growvera\.com\.au$/i;

/** Throws if any key looks like an email field or any string holds an email address. */
export function assertNoEmail(value: unknown, path = "$", allowed: ReadonlySet<string> = new Set()): void {
  if (typeof value === "string") {
    if ((value.match(VALUE_EMAIL) ?? []).some((m) => {
      const addr = m.replace(/[.,;:]+$/, "").toLowerCase();
      return !OWN_DOMAIN.test(addr) && !allowed.has(addr);
    })) throw new Error(`refused: ${path} contains an email address`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertNoEmail(v, `${path}[${i}]`, allowed));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (KEY_EMAIL.test(k)) throw new Error(`refused: ${path}.${k} is an email field`);
      assertNoEmail(v, `${path}.${k}`, allowed);
    }
  }
}

function readJson<T>(file: string, fallback: T): T {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

/**
 * Where the store keeps its data. The file backend (pipeline/.leadgen/) is the
 * local mode; pipeline/leadgen/crmStore.ts keeps the same data in the CRM for
 * outreach on GitHub Actions (loaded at the start of a run, written at the end).
 */
export interface StoreBackend {
  /** A label for messages and the dry-run check (the folder, for files). */
  readonly label: string;
  readLeads(): Lead[];
  readQueue(): QueueItem[];
  writeLeadsQueue(leads: Lead[], queue: QueueItem[]): void;
  readContacts(): ContactEvidence[];
  appendContact(c: ContactEvidence): void;
  readEvents(): LeadEvent[];
  appendEvent(e: LeadEvent): void;
  /** Runs fn while no other writer can change leads or the queue. */
  withLock(fn: () => void): void;
}

const readLines = <T>(file: string): T[] =>
  fs.existsSync(file)
    ? fs
        .readFileSync(file, "utf8")
        .split("\n")
        .filter((line) => line.trim() !== "")
        .map((line) => JSON.parse(line) as T)
    : [];

export class FileBackend implements StoreBackend {
  constructor(readonly label: string = storeDir()) {
    fs.mkdirSync(label, { recursive: true });
  }
  private file(name: string): string {
    return path.join(this.label, name);
  }
  readLeads(): Lead[] {
    return readJson<Lead[]>(this.file("leads.json"), []);
  }
  readQueue(): QueueItem[] {
    return readJson<QueueItem[]>(this.file("queue.json"), []);
  }
  /** Writes leads.json and queue.json atomically (tmp file, then rename). */
  writeLeadsQueue(leads: Lead[], queue: QueueItem[]): void {
    for (const [name, data] of [
      ["leads.json", leads],
      ["queue.json", queue],
    ] as const) {
      const target = this.file(name);
      const tmp = `${target}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n");
      fs.renameSync(tmp, target);
    }
  }
  readContacts(): ContactEvidence[] {
    return readLines<ContactEvidence>(this.file("contacts.jsonl"));
  }
  appendContact(c: ContactEvidence): void {
    fs.appendFileSync(this.file("contacts.jsonl"), JSON.stringify(c) + "\n");
  }
  readEvents(): LeadEvent[] {
    return readLines<LeadEvent>(this.file("events.jsonl"));
  }
  appendEvent(e: LeadEvent): void {
    fs.appendFileSync(this.file("events.jsonl"), JSON.stringify(e) + "\n");
  }
  /**
   * Every write re-reads the files under a lock first, so the CLI and the
   * /admin/queue page (next dev) cannot overwrite each other's changes.
   */
  withLock(fn: () => void): void {
    const lock = this.file(".lock");
    let fd: number | undefined;
    for (let i = 0; i < 100 && fd === undefined; i++) {
      try {
        fd = fs.openSync(lock, "wx");
      } catch {
        // A lock older than 30 s is left over from a crash.
        try {
          if (Date.now() - fs.statSync(lock).mtimeMs > 30_000) fs.rmSync(lock, { force: true });
        } catch {}
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
      }
    }
    if (fd === undefined) throw new Error(`store is locked (${lock}); another command is writing. Try again.`);
    try {
      fn();
    } finally {
      fs.closeSync(fd);
      fs.rmSync(lock, { force: true });
    }
  }
}

export class LeadStore {
  private leadList: Lead[] = [];
  private queueList: QueueItem[] = [];
  readonly backend: StoreBackend;

  constructor(dirOrBackend: string | StoreBackend = storeDir()) {
    this.backend = typeof dirOrBackend === "string" ? new FileBackend(dirOrBackend) : dirOrBackend;
    this.load();
  }

  /** The folder (file mode) or the backend's label. */
  get dir(): string {
    return this.backend.label;
  }

  /** (Re)reads leads and the queue. A missing file is an empty store. */
  load(): void {
    this.leadList = this.backend.readLeads();
    this.queueList = this.backend.readQueue();
  }

  /** Writes leads and the queue. */
  save(): void {
    assertNoEmail(this.leadList, "leads");
    for (const q of this.queueList) assertNoEmail(q, `queue ${q.key}`, this.allowedFor(q));
    this.backend.writeLeadsQueue(this.leadList, this.queueList);
  }

  upsertLead(lead: Lead): void {
    assertNoEmail(lead, `lead ${lead.id}`);
    this.mutate(() => {
      const i = this.leadList.findIndex((l) => l.id === lead.id);
      if (i >= 0) this.leadList[i] = lead;
      else this.leadList.push(lead);
    });
  }

  /** Re-reads under the backend's lock, applies fn, and saves. */
  mutate(fn: () => void): void {
    this.backend.withLock(() => {
      this.load();
      fn();
      this.save();
    });
  }

  getLead(id: string): Lead | undefined {
    return this.leadList.find((l) => l.id === id);
  }

  leads(): Lead[] {
    return [...this.leadList];
  }

  queue(): QueueItem[] {
    return [...this.queueList];
  }

  /** Replaces the item with the same key, or adds it. */
  putQueueItem(item: QueueItem): void {
    assertNoEmail(item, `queue ${item.key}`, this.allowedFor(item));
    this.mutate(() => {
      const i = this.queueList.findIndex((q) => q.key === item.key);
      if (i >= 0) this.queueList[i] = item;
      else this.queueList.push(item);
    });
  }

  /** Email drafts may carry the lead's own evidenced address, and nothing else. */
  private allowedFor(q: QueueItem): ReadonlySet<string> {
    if (!EMAIL_STEPS.has(q.step)) return new Set();
    return new Set(this.contacts(q.leadId).map((c) => c.email.toLowerCase()));
  }

  /**
   * The evidence log (contacts.jsonl): the only file that holds email
   * addresses, each typed in by a person with its consent evidence. Append-only.
   */
  addContact(c: ContactEvidence): void {
    if (!/^[^@\s<>()]+@[^@\s<>()]+\.[a-z]{2,}$/i.test(c.email)) throw new Error(`"${c.email}" is not an email address`);
    if (c.basis !== "owner" && c.basis !== "role" && !(c.basis === "sole" && c.auto)) throw new Error('basis must be "owner" or "role" (Spam Act Sch 2 cl 4(2)(a))');
    if (c.noRefusalStatement !== true) throw new Error("the no-refusal-statement check (Sch 2 cl 4(2)(d)) must be confirmed");
    const lead = this.getLead(c.leadId);
    if (!lead) throw new Error(`no lead ${c.leadId}`);
    const host = (u: string | undefined) => {
      try {
        return u ? new URL(u).hostname.replace(/^www\./, "").toLowerCase() : "";
      } catch {
        return "";
      }
    };
    if (!host(lead.site.finalUrl) || host(c.pageUrl) !== host(lead.site.finalUrl)) throw new Error(`the page must be on the lead's own site (${host(lead.site.finalUrl) || "unknown"}), not ${host(c.pageUrl) || c.pageUrl}`);
    if (!c.pageCheck.addressShown) throw new Error("the address was not found on the page given; it must be conspicuously published there");
    if (c.pageCheck.refusalPhrase) throw new Error(`the page says "${c.pageCheck.refusalPhrase}": no inferred consent (Sch 2 cl 4(2)(d))`);
    if (c.auto) {
      // Collector: the full s16(5) record or nothing (cl 4(2) fields, the page and the scan).
      const a = c.auto;
      if (!a.rule || !a.snippet || !/^[0-9a-f]{64}$/.test(a.pageSha256) || a.refusalScan !== "none" || !a.pagesScanned.length || !a.pagesScanned.some((p) => p.url === c.pageUrl) || !a.collector)
        throw new Error(`incomplete evidence record for ${c.leadId}: rule, snippet, page sha256, pages scanned and the refusal scan are all required`);
      if (a.pagesScanned.some((p) => host(p.url) !== host(lead.site.finalUrl))) throw new Error("the collector read a page off the lead's own site");
    } else if (!c.by || /^(dry-run|bot|agent|claude|collect\.v\d+)$/i.test(c.by) && !this.dir.includes(".leadgen/dry-run")) throw new Error("a real person must add the address (--by)");
    this.backend.appendContact(c);
    // The consent basis, for the schedule and the funnel (no address in the event).
    this.appendEvent({ type: "consent", leadId: c.leadId, at: c.seenAt, channel: "email", granted: true, words: `inferred (Spam Act Sch 2 cl 4(2)), basis ${c.basis}: address published on ${c.pageUrl}`, by: c.by });
  }

  contacts(leadId?: string): ContactEvidence[] {
    const all = this.backend.readContacts();
    return leadId === undefined ? all : all.filter((c) => c.leadId === leadId);
  }

  appendEvent(e: LeadEvent): void {
    assertNoEmail(e, `event ${e.type}`);
    this.backend.appendEvent(e);
  }

  /** All events, or only those for one lead, in write order. */
  events(leadId?: string): LeadEvent[] {
    const all = this.backend.readEvents();
    return leadId === undefined ? all : all.filter((e) => e.leadId === leadId);
  }
}
