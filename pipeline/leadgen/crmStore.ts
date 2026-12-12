/**
 * The lead store in the CRM (D1 or Airtable, through src/lib/store), for outreach
 * on GitHub Actions: nothing lives on the owner's computer.
 *
 * A run loads everything with strict reads (a failed read stops the run before
 * anything is sent), works in memory through the same LeadStore the local mode
 * uses, and writes what changed at the end (`flush`). Runs never overlap (the
 * workflow's concurrency group), so last-writer-wins is safe. Events and
 * evidence are append-only: they are created, never updated or deleted.
 *
 * Tables: ProspectLeads, OutreachQueue, OutreachEvents, ContactEvidence, and
 * one Settings row (Key "leadgen_outreach_state") for the sender's state.
 */
import type { StoreRecord } from "../../src/lib/store";
import { setStateIO, type OutreachState } from "./autosend";
import { LeadStore, type StoreBackend } from "./store";
import type { ContactEvidence, Lead, LeadEvent, QueueItem } from "./types";

export const STATE_KEY = "leadgen_outreach_state";

type Crm = typeof import("../../src/lib/store");

/** A ContactEvidence row back to the store's record. */
export function contactFromRow(f: Record<string, unknown>): ContactEvidence {
  const s = (k: string) => (typeof f[k] === "string" ? (f[k] as string) : "");
  const collector = s("Collector");
  const at = s("FetchedAt");
  return {
    leadId: s("LeadId"),
    email: s("Email"),
    basis: (s("Basis") || "role") as ContactEvidence["basis"],
    pageUrl: s("PageUrl"),
    seenAt: at,
    noRefusalStatement: true,
    pageCheck: { fetchedAt: at, addressShown: true, refusalPhrase: null },
    by: s("CreatedBy"),
    ...(collector
      ? { auto: { rule: s("Rule"), snippet: s("Snippet"), pageSha256: s("PageSha256"), pagesScanned: JSON.parse(s("PagesScanned") || "[]"), refusalScan: "none" as const, collector } }
      : {}),
  };
}

/** A hand-entered contact as a ContactEvidence row (collector rows are written by evidence.ts before use). */
export function manualContactRow(c: ContactEvidence): Record<string, unknown> {
  return {
    LeadId: c.leadId,
    Email: c.email,
    Basis: c.basis,
    Rule: `hand-entered (${c.basis})`,
    PageUrl: c.pageUrl,
    FetchedAt: c.pageCheck.fetchedAt,
    Snippet: "",
    PageSha256: "",
    PagesScanned: "[]",
    RefusalScan: c.pageCheck.refusalPhrase ? "phrase found" : "none",
    Collector: "",
    CreatedBy: c.by,
  };
}

class CrmBackend implements StoreBackend {
  readonly label = "crm";
  leadIds = new Map<string, string>();
  queueIds = new Map<string, string>();
  dirtyLeads = new Set<string>();
  dirtyQueue = new Set<string>();
  newEvents: LeadEvent[] = [];
  newContacts: ContactEvidence[] = [];
  constructor(
    public leads: Lead[],
    public queue: QueueItem[],
    public contacts: ContactEvidence[],
    public events: LeadEvent[],
  ) {}
  readLeads() {
    return structuredClone(this.leads);
  }
  readQueue() {
    return structuredClone(this.queue);
  }
  writeLeadsQueue(leads: Lead[], queue: QueueItem[]) {
    const before = new Map(this.leads.map((l) => [l.id, JSON.stringify(l)]));
    for (const l of leads) if (before.get(l.id) !== JSON.stringify(l)) this.dirtyLeads.add(l.id);
    const beforeQ = new Map(this.queue.map((q) => [q.key, JSON.stringify(q)]));
    for (const q of queue) if (beforeQ.get(q.key) !== JSON.stringify(q)) this.dirtyQueue.add(q.key);
    this.leads = structuredClone(leads);
    this.queue = structuredClone(queue);
  }
  readContacts() {
    return [...this.contacts];
  }
  appendContact(c: ContactEvidence) {
    this.contacts.push(c);
    // A collector record is already in ContactEvidence (evidence.ts writes it first); a hand-entered one is written at flush.
    if (!c.auto) this.newContacts.push(c);
  }
  readEvents() {
    return [...this.events];
  }
  appendEvent(e: LeadEvent) {
    this.events.push(e);
    this.newEvents.push(e);
  }
  withLock(fn: () => void) {
    fn();
  }
}

export interface CrmSession {
  store: LeadStore;
  /** Writes everything that changed. Throws if any write failed (the run then shows as failed). */
  flush(): Promise<void>;
}

const parse = <T>(r: StoreRecord<Record<string, unknown>>): T => JSON.parse(String(r.fields.Data ?? "null")) as T;

export async function openCrmStore(crm?: Crm): Promise<CrmSession> {
  const c = crm ?? (await import("../../src/lib/store"));
  if (!c.isConfigured()) throw new Error(`the CRM (${c.backend()}) is not configured; outreach on Actions needs it`);
  const [leadRows, queueRows, eventRows, contactRows, stateRows] = await Promise.all([
    c.listRecordsStrict(c.TABLES.prospectLeads()),
    c.listRecordsStrict(c.TABLES.outreachQueue()),
    c.listRecordsStrict(c.TABLES.outreachEvents(), { sort: [{ field: "At", direction: "asc" }] }),
    c.listRecordsStrict(c.TABLES.contactEvidence()),
    c.listRecordsStrict(c.TABLES.settings(), { where: [c.eq("Key", STATE_KEY)], maxRecords: 1 }),
  ]);
  const backend = new CrmBackend(
    leadRows.map((r) => parse<Lead>(r)).filter(Boolean),
    queueRows.map((r) => parse<QueueItem>(r)).filter(Boolean),
    contactRows.map((r) => contactFromRow(r.fields)),
    eventRows.map((r) => parse<LeadEvent>(r)).filter(Boolean),
  );
  for (const r of leadRows) backend.leadIds.set(String(r.fields.LeadId), r.id);
  for (const r of queueRows) backend.queueIds.set(String(r.fields.Key), r.id);

  let state: OutreachState | undefined = stateRows[0] ? JSON.parse(String(stateRows[0].fields.Value ?? "{}")) : undefined;
  let stateId = stateRows[0]?.id;
  let stateDirty = false;
  setStateIO({
    load: () => ({ lastUid: 0, sendingDays: [], batchApproved: [], ...(state ?? {}) }),
    save: (s) => {
      state = s;
      stateDirty = true;
    },
  });

  const store = new LeadStore(backend);
  return {
    store,
    async flush() {
      const failures: string[] = [];
      const now = new Date().toISOString();
      const upsert = async (table: string, ids: Map<string, string>, keyField: string, items: { key: string; fields: Record<string, unknown> }[]) => {
        const updates = items.filter((i) => ids.has(i.key)).map((i) => ({ id: ids.get(i.key)!, fields: i.fields }));
        const creates = items.filter((i) => !ids.has(i.key));
        if (updates.length && !(await c.updateRecords(table, updates))) failures.push(`${table}: ${updates.length} updates`);
        if (creates.length) {
          const made = await c.createRecords(table, creates.map((i) => i.fields));
          if (made.length !== creates.length) failures.push(`${table}: ${creates.length - made.length} of ${creates.length} creates`);
          for (const m of made) ids.set(String(m.fields[keyField]), m.id);
        }
      };
      await upsert(
        c.TABLES.prospectLeads(),
        backend.leadIds,
        "LeadId",
        backend.leads.filter((l) => backend.dirtyLeads.has(l.id)).map((l) => ({ key: l.id, fields: { LeadId: l.id, Data: JSON.stringify(l), UpdatedAt: now } })),
      );
      await upsert(
        c.TABLES.outreachQueue(),
        backend.queueIds,
        "Key",
        backend.queue.filter((q) => backend.dirtyQueue.has(q.key)).map((q) => ({ key: q.key, fields: { Key: q.key, LeadId: q.leadId, Status: q.status, Data: JSON.stringify(q), UpdatedAt: now } })),
      );
      if (backend.newEvents.length) {
        const rows = backend.newEvents.map((e) => ({ LeadId: e.leadId, Type: e.type, At: e.at, Data: JSON.stringify(e) }));
        const made = await c.createRecords(c.TABLES.outreachEvents(), rows);
        if (made.length !== rows.length) failures.push(`${c.TABLES.outreachEvents()}: ${rows.length - made.length} of ${rows.length} events`);
      }
      if (backend.newContacts.length) {
        const made = await c.createRecords(c.TABLES.contactEvidence(), backend.newContacts.map(manualContactRow));
        if (made.length !== backend.newContacts.length) failures.push(`${c.TABLES.contactEvidence()}: hand-entered contacts`);
      }
      if (stateDirty && state) {
        const fields = { Key: STATE_KEY, Value: JSON.stringify(state) };
        if (stateId) {
          if (!(await c.updateRecords(c.TABLES.settings(), [{ id: stateId, fields }]))) failures.push("Settings: outreach state");
        } else {
          const made = await c.createRecords(c.TABLES.settings(), [fields]);
          if (made.length !== 1) failures.push("Settings: outreach state");
          else stateId = made[0].id;
        }
      }
      backend.dirtyLeads.clear();
      backend.dirtyQueue.clear();
      backend.newEvents = [];
      backend.newContacts = [];
      stateDirty = false;
      if (failures.length) throw new Error(`CRM write incomplete: ${failures.join("; ")}`);
    },
  };
}
