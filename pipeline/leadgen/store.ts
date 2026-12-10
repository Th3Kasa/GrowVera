/**
 * Local JSON store for the lead pipeline (docs/growth/PLAN.md, architecture decision 1).
 *
 * Files under STORE_DIR (git-ignored):
 *   leads.json    Lead[]           rewritten atomically
 *   queue.json    QueueItem[]      rewritten atomically
 *   events.jsonl  LeadEvent, one per line, append-only
 *
 * Every write passes assertNoEmail (Spam Act Part 3: we never store
 * installers' email addresses).
 */

import fs from "node:fs";
import path from "node:path";
import type { Lead, LeadEvent, QueueItem } from "./types";

export const STORE_DIR = process.env.LEADGEN_DIR || "pipeline/.leadgen";

const KEY_EMAIL = /e[\s_-]*mail/i;
const VALUE_EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi;
/** GrowVera's own addresses (the sender block on every letter) are not prospect data. */
const OWN_DOMAIN = /@growvera\.com\.au$/i;

/** Throws if any key looks like an email field or any string holds an email address. */
export function assertNoEmail(value: unknown, path = "$"): void {
  if (typeof value === "string") {
    if ((value.match(VALUE_EMAIL) ?? []).some((m) => !OWN_DOMAIN.test(m.replace(/[.,;:]+$/, "")))) throw new Error(`refused: ${path} contains an email address`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertNoEmail(v, `${path}[${i}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (KEY_EMAIL.test(k)) throw new Error(`refused: ${path}.${k} is an email field`);
      assertNoEmail(v, `${path}.${k}`);
    }
  }
}

function readJson<T>(file: string, fallback: T): T {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export class LeadStore {
  private leadList: Lead[] = [];
  private queueList: QueueItem[] = [];

  constructor(readonly dir: string = STORE_DIR) {
    fs.mkdirSync(dir, { recursive: true });
    this.load();
  }

  private file(name: string): string {
    return path.join(this.dir, name);
  }

  /** (Re)reads leads.json and queue.json. A missing file is an empty store. */
  load(): void {
    this.leadList = readJson<Lead[]>(this.file("leads.json"), []);
    this.queueList = readJson<QueueItem[]>(this.file("queue.json"), []);
  }

  /** Writes leads.json and queue.json atomically (tmp file, then rename). */
  save(): void {
    assertNoEmail(this.leadList, "leads");
    assertNoEmail(this.queueList, "queue");
    for (const [name, data] of [
      ["leads.json", this.leadList],
      ["queue.json", this.queueList],
    ] as const) {
      const target = this.file(name);
      const tmp = `${target}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n");
      fs.renameSync(tmp, target);
    }
  }

  upsertLead(lead: Lead): void {
    assertNoEmail(lead, `lead ${lead.id}`);
    this.mutate(() => {
      const i = this.leadList.findIndex((l) => l.id === lead.id);
      if (i >= 0) this.leadList[i] = lead;
      else this.leadList.push(lead);
    });
  }

  /**
   * Every write re-reads the files under a lock first, so the CLI and the
   * /admin/queue page (next dev) cannot overwrite each other's changes.
   */
  mutate(fn: () => void): void {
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
      this.load();
      fn();
      this.save();
    } finally {
      fs.closeSync(fd);
      fs.rmSync(lock, { force: true });
    }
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
    assertNoEmail(item, `queue ${item.key}`);
    this.mutate(() => {
      const i = this.queueList.findIndex((q) => q.key === item.key);
      if (i >= 0) this.queueList[i] = item;
      else this.queueList.push(item);
    });
  }

  appendEvent(e: LeadEvent): void {
    assertNoEmail(e, `event ${e.type}`);
    fs.appendFileSync(this.file("events.jsonl"), JSON.stringify(e) + "\n");
  }

  /** All events, or only those for one lead, in file (write) order. */
  events(leadId?: string): LeadEvent[] {
    const file = this.file("events.jsonl");
    if (!fs.existsSync(file)) return [];
    const all = fs
      .readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => JSON.parse(line) as LeadEvent);
    return leadId === undefined ? all : all.filter((e) => e.leadId === leadId);
  }
}
