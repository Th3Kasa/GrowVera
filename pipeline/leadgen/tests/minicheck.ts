/**
 * Offline tests for the mini-check rows (minicheck.ts). No network: a temp
 * store on disk, one fixture lead.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { latestMiniCheck, recordMiniCheck, type MiniCheckRow } from "../minicheck";
import { LeadStore } from "../store";
import type { Lead } from "../types";

function lead(id: string): Lead {
  const at = "2026-12-01T00:00:00.000Z";
  return {
    id,
    placeId: `place-${id}`,
    trade: "hvac",
    corridor: "penrith",
    code: `C${id}`,
    site: { fetchedAt: at, finalUrl: "https://acme.example/", status: "own", reason: "test", identity: { phones: [] }, signals: [], limits: [] },
    score: { total: 50, grade: "C", lines: [], reason: "test" },
    createdAt: at,
    updatedAt: at,
  };
}

function refuses(fn: () => void, pattern: RegExp, why: string): void {
  assert.throws(fn, pattern, why);
}

export async function run(): Promise<void> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-minicheck-"));
  const store = new LeadStore(dir);
  store.upsertLead(lead("M1"));
  store.upsertLead(lead("M2"));
  const now = new Date("2026-12-12T01:00:00.000Z");

  // accepted row round-trips
  const row: MiniCheckRow = { leadId: "M1", checkedAt: "2026-12-11T09:30:00Z", aiAnswersChecked: 5, aiAnswersNamingAnyInstaller: 2 };
  recordMiniCheck(store, row, "basem", now);
  assert.deepEqual(latestMiniCheck(store, "M1"), row, "accepted row round-trips");
  const ev = store.events("M1").filter((e) => e.type === "minicheck");
  assert.deepEqual(ev, [{ type: "minicheck", leadId: "M1", at: now.toISOString(), checkedAt: row.checkedAt, aiAnswersChecked: 5, aiAnswersNamingAnyInstaller: 2, by: "basem" }], "one minicheck event written");

  // optional counts may be left out
  recordMiniCheck(store, { leadId: "M2", checkedAt: "2026-12-11T09:30:00.123Z" }, "basem", now);
  assert.deepEqual(latestMiniCheck(store, "M2"), { leadId: "M2", checkedAt: "2026-12-11T09:30:00.123Z" }, "counts are optional");

  // refusals
  refuses(() => recordMiniCheck(store, { ...row, leadId: "NOPE" }, "basem", now), /no lead NOPE/, "unknown lead");
  refuses(() => recordMiniCheck(store, { ...row, checkedAt: "11/12/2026" }, "basem", now), /ISO/, "non-ISO checkedAt");
  refuses(() => recordMiniCheck(store, { ...row, checkedAt: "2026-13-45T00:00:00Z" }, "basem", now), /ISO/, "impossible checkedAt");
  refuses(() => recordMiniCheck(store, { ...row, aiAnswersChecked: -1 }, "basem", now), /whole number/, "negative count");
  refuses(() => recordMiniCheck(store, { ...row, aiAnswersChecked: 2.5 }, "basem", now), /whole number/, "non-integer count");
  refuses(() => recordMiniCheck(store, { ...row, aiAnswersNamingAnyInstaller: 6 }, "basem", now), /cannot exceed/, "naming > checked");
  refuses(() => recordMiniCheck(store, { ...row, reviewCount: 40 } as MiniCheckRow, "basem", now), /Maps terms 3\.2\.3/, "reviewCount refused with its own message");
  refuses(() => recordMiniCheck(store, { ...row, rating: 4.8 } as MiniCheckRow, "basem", now), /"rating"/, "any other key refused");
  assert.equal(store.events("M1").filter((e) => e.type === "minicheck").length, 1, "refused rows write nothing");

  // latest wins
  recordMiniCheck(store, { leadId: "M1", checkedAt: "2026-12-12T08:00:00Z", aiAnswersChecked: 9, aiAnswersNamingAnyInstaller: 0 }, "basem", now);
  assert.deepEqual(latestMiniCheck(store, "M1"), { leadId: "M1", checkedAt: "2026-12-12T08:00:00Z", aiAnswersChecked: 9, aiAnswersNamingAnyInstaller: 0 }, "latest row wins");
  assert.equal(latestMiniCheck(store, "M3"), undefined, "no rows: undefined");

  fs.rmSync(dir, { recursive: true, force: true });
}
