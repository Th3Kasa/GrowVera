/**
 * Prospect CSV for a cell and the per-prospect code printed on the letter.
 *
 * Columns: business,website,phone,address,suburb,trade. Publicly listed
 * business details only. There is deliberately NO email column: the plan forbids
 * collecting tradies' email addresses from the web, so a CSV with an email
 * column (or an email address in any cell) is rejected.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { domainOf, normalise } from "../aeo/analyze";
import { suburbShort } from "./questions";

export interface Prospect {
  business: string;
  website: string;
  phone: string;
  address: string;
  suburb: string;
  trade: string;
}

export interface CodedProspect extends Prospect {
  code: string;
}

export const PROSPECT_COLUMNS = ["business", "website", "phone", "address", "suburb", "trade"] as const;

/** 32 characters, no 0/O/1/I, so a code read down the phone or typed from a letter is not mistaken. */
export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_RE = /^[A-Z0-9]{4,8}$/;
export const CODE_LENGTH = 6;

/** RFC 4180-style parser: quoted fields, doubled quotes, CRLF or LF, quoted newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

export function csvCell(value: string | number | boolean): string {
  let s = String(value);
  // Spreadsheet formula injection: a business name is untrusted text.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const EMAIL_HEADER = /e[\s_-]*mail|^mail$/i;
const EMAIL_VALUE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

export function parseProspects(text: string, source = "prospects CSV"): Prospect[] {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error(`${source}: needs a header row and at least one prospect`);
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const badHeader = header.find((h) => EMAIL_HEADER.test(h));
  if (badHeader) throw new Error(`${source}: has an email column ("${badHeader}"). Do not collect or store tradies' email addresses; remove the column.`);
  const missing = PROSPECT_COLUMNS.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`${source}: missing column(s): ${missing.join(", ")}. Expected: ${PROSPECT_COLUMNS.join(",")}`);
  const extra = header.filter((h) => !(PROSPECT_COLUMNS as readonly string[]).includes(h));
  if (extra.length) throw new Error(`${source}: unexpected column(s): ${extra.join(", ")}. Expected: ${PROSPECT_COLUMNS.join(",")}`);
  const idx = Object.fromEntries(PROSPECT_COLUMNS.map((c) => [c, header.indexOf(c)])) as Record<(typeof PROSPECT_COLUMNS)[number], number>;
  const out: Prospect[] = [];
  rows.slice(1).forEach((r, n) => {
    const get = (c: (typeof PROSPECT_COLUMNS)[number]) => (r[idx[c]] ?? "").trim();
    const p: Prospect = { business: get("business"), website: get("website"), phone: get("phone"), address: get("address"), suburb: get("suburb"), trade: get("trade") };
    for (const [k, v] of Object.entries(p)) {
      if (EMAIL_VALUE.test(v)) throw new Error(`${source}: row ${n + 2} column "${k}" contains an email address. Remove it; this file holds no email addresses.`);
    }
    if (!p.business) throw new Error(`${source}: row ${n + 2} has no business name`);
    if (!p.suburb || !p.trade) throw new Error(`${source}: row ${n + 2} (${p.business}) needs suburb and trade`);
    out.push(p);
  });
  return out;
}

export function loadProspects(path: string): Prospect[] {
  return parseProspects(readFileSync(path, "utf8"), path);
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Rows for one cell (trade x suburb), matched case-insensitively with the state ignored. */
export function prospectsForCell(all: Prospect[], trade: string, suburb: string): Prospect[] {
  return all.filter((p) => key(p.trade) === key(trade) && key(suburbShort(p.suburb)) === key(suburbShort(suburb)));
}

function digest(parts: string[], salt: number): Buffer {
  return createHash("sha256").update(parts.join("|")).update(`#${salt}`).digest();
}

function codeFrom(buf: Buffer, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length];
  return out;
}

/**
 * One short code per prospect. Deterministic for the same cell and business
 * (trade, suburb, normalised name, website domain), so reruns print the same
 * code. Prospects are coded in a sorted order and any clash is re-hashed with a
 * counter, so the result does not depend on CSV row order.
 */
export function assignCodes(trade: string, suburb: string, prospects: Prospect[]): CodedProspect[] {
  const identity = (p: Prospect) => [key(trade), key(suburbShort(suburb)), normalise(p.business) || key(p.business), domainOf(p.website)];
  const ids = prospects.map((p) => identity(p).join("|"));
  if (new Set(ids).size !== ids.length) {
    const dup = prospects.find((_, i) => ids.indexOf(ids[i]) !== i);
    throw new Error(`prospects: "${dup?.business}" appears more than once for this cell`);
  }
  const order = prospects.map((_, i) => i).sort((a, b) => (ids[a] < ids[b] ? -1 : ids[a] > ids[b] ? 1 : 0));
  const used = new Set<string>();
  const codes = new Map<number, string>();
  for (const i of order) {
    let salt = 0;
    let code = codeFrom(digest(identity(prospects[i]), salt), CODE_LENGTH);
    while (used.has(code)) code = codeFrom(digest(identity(prospects[i]), ++salt), CODE_LENGTH);
    used.add(code);
    codes.set(i, code);
  }
  return prospects.map((p, i) => ({ ...p, code: codes.get(i) as string }));
}
