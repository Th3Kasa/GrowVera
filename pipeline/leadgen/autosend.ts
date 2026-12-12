/**
 * Automatic outreach (owner decision, 10 Dec 2026): collect, queue, approve and
 * send first-contact emails and their two follow-ups with as little human
 * work as the law allows. docs/growth/law-check.md and docs/growth/first-batch.md.
 *
 * The kill switch is LEADGEN_AUTOSEND, default "off": nothing is sent and
 * nothing is approved until the owner sets "batch" (the owner approves each
 * day's batch with one command) or "auto" (automatic after LEADGEN_BATCH_DAYS
 * sending days of batch approval; batch until then).
 *
 * One `tick` does at most one send. Run it every few minutes (cron, launchd or
 * Task Scheduler), or `npm run leads -- outreach loop`, which ticks every minute.
 *
 * Every send, in order:
 *   - the inbox is read first: any reply or bounce stops that lead's sequence,
 *     an opt-out reply suppresses it (Spam Act Sch 2 cl 6, within 2 business days);
 *   - Mon-Fri 09:00-17:00 Sydney time only, never on a listed public holiday;
 *   - the sending domain's SPF, DKIM and DMARC pass (once a day, scripts/cutover-verify.mjs);
 *   - the daily cap (the ramp) and a random gap since the last send;
 *   - the bounce brake: two or more bounces above LEADGEN_BOUNCE_MAX (default 2%)
 *     of the last 14 days' sends pause sending until the rate falls;
 *   - the finding is re-checked on their live site; if it is no longer true the email is cancelled (ACL s18, s29);
 *   - the do-not-contact list is read strictly (a read failure refuses);
 *   - the live Privacy Policy still describes first contact;
 *   - plain text, one link (the unsubscribe page), no tracking, RFC 8058 one-click List-Unsubscribe.
 *
 * A reply that is not an opt-out or a bounce is emailed to NOTIFY_TO straight
 * away, so it can be answered within the hour rather than in the next summary.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { defaultDeps, safeGet, type FetchDeps } from "./fetchSafe";
import { autoApprovalAllowed, openIncidents } from "./gates";
import { OPT_OUT } from "./outcomes";
import { gatedTransition, transition, draftSha, weeklyCap, weeklyLetterCount } from "./queue";
import { sendingHoursOk, sydneyYmd, dueTouches } from "./schedule";
import { assertNotSuppressed, readyToSend, syncSuppression } from "./send";
import { costLine } from "../../src/lib/costs";
import { detectSignals } from "./signals";
import { storeDir, type LeadStore } from "./store";
import type { QueueItem } from "./types";

export type Mode = "off" | "batch" | "auto";

export interface OutreachConfig {
  mode: Mode;
  batchDays: number;
  dailyCap: number;
  gapMinutes: [number, number];
  /** Bounce share of the last 14 days' sends above which sending pauses (default 0.02). */
  bounceMax?: number;
  smtp: { host: string; port: number; user: string; pass: string };
  imap: { host: string; port: number };
  domain: string;
  dkimSelector: string;
  notifyTo: string;
}

export function outreachConfig(env: NodeJS.ProcessEnv = process.env): OutreachConfig {
  const mode = (env.LEADGEN_AUTOSEND || "off").toLowerCase();
  const user = env.OUTREACH_SMTP_USER || "";
  const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  return {
    mode: mode === "batch" || mode === "auto" ? mode : "off",
    batchDays: num(env.LEADGEN_BATCH_DAYS, 10),
    dailyCap: num(env.LEADGEN_DAILY_CAP, 10),
    gapMinutes: [num(env.LEADGEN_GAP_MIN, 4), Math.max(num(env.LEADGEN_GAP_MIN, 4), num(env.LEADGEN_GAP_MAX, 11))],
    bounceMax: num(env.LEADGEN_BOUNCE_MAX, 0.02),
    smtp: { host: env.OUTREACH_SMTP_HOST || "smtp.zoho.com.au", port: num(env.OUTREACH_SMTP_PORT, 465), user, pass: env.OUTREACH_SMTP_PASS || "" },
    imap: { host: env.OUTREACH_IMAP_HOST || "imap.zoho.com.au", port: num(env.OUTREACH_IMAP_PORT, 993) },
    domain: env.OUTREACH_DOMAIN || user.split("@")[1] || "",
    dkimSelector: env.OUTREACH_DKIM_SELECTOR || "",
    notifyTo: env.NOTIFY_TO || "help@growvera.com.au",
  };
}

/** One message: `text` is the sender's own words (quoted history removed); `raw` is the whole message, for bounces. */
export interface InboxMessage {
  uid: number;
  from: string;
  subject: string;
  text: string;
  raw: string;
}

/** The part of a reply the person wrote: everything before the quoted original. */
export function ownWords(text: string): string {
  const cut = text.search(/^\s*>|^On .{0,200}wrote:\s*$|^-{2,}\s*Original Message\s*-{2,}|^From:\s.*$|^Sent from my /im);
  return (cut >= 0 ? text.slice(0, cut) : text).trim();
}

/** Things the tick talks to, swappable in tests. */
export interface OutreachDeps {
  sendMail(msg: { from: string; to: string; subject: string; text: string; headers: Record<string, string> }): Promise<void>;
  /** Messages in the outreach mailbox's INBOX with a UID above `afterUid` (read-only: nothing is moved, flagged or deleted). */
  inbox(afterUid: number): Promise<InboxMessage[]>;
  /** SPF, DKIM and DMARC for the sending domain all pass. */
  dnsOk(domain: string, selector: string): Promise<{ ok: boolean; detail: string }>;
  notify(subject: string, text: string): Promise<boolean>;
  /** Writes the store now (the CRM store on Actions); called after recording a send attempt and before sending. */
  persist?(): Promise<void>;
  fetch: FetchDeps;
  random(): number;
}

export interface OutreachState {
  lastUid: number;
  lastSentAt?: string;
  nextSendAfter?: string;
  sendingDays: string[];
  batchApproved: string[];
  dns?: { day: string; ok: boolean; detail: string };
  summaryDay?: string;
  /** The Sydney day the owner was last told sending is paused for bounces. */
  brakeNotifiedDay?: string;
  /** Sending through Instantly (provider.ts): sync cursors, follow-up counts, DNS and campaign state. */
  provider?: import("./provider").ProviderState;
}

type State = OutreachState;

const stateFile = () => path.join(storeDir(), "outreach-state.json");
const fileStateIO = {
  load(): State {
    try {
      return { lastUid: 0, sendingDays: [], batchApproved: [], ...JSON.parse(fs.readFileSync(stateFile(), "utf8")) };
    } catch {
      return { lastUid: 0, sendingDays: [], batchApproved: [] };
    }
  },
  save(s: State): void {
    fs.mkdirSync(storeDir(), { recursive: true });
    fs.writeFileSync(stateFile(), JSON.stringify(s, null, 2) + "\n");
  },
};
let stateIO: { load(): State; save(s: State): void } = fileStateIO;
/** Where the sender's state lives: a local file by default, the CRM's Settings row on Actions (crmStore.ts). */
export function setStateIO(io: { load(): State; save(s: State): void } | null): void {
  stateIO = io ?? fileStateIO;
}
const loadState = () => stateIO.load();
/** The sender's saved state, wherever it lives (provider.ts uses it). */
export const outreachStateIO = { load: (): State => stateIO.load(), save: (s: State): void => stateIO.save(s) };
const saveState = (s: State) => stateIO.save(s);

const BOUNCE_FROM = /mailer-daemon|postmaster|mail delivery (?:sub)?system/i;
const BOUNCE_SUBJECT = /undeliver|delivery status notification|delivery (?:has )?failed|returned mail|failure notice|could not be delivered/i;
const FREE_MAIL = /@(?:gmail|googlemail|outlook|hotmail|live|msn|yahoo|icloud|me|bigpond|optusnet|iinet|tpg|westnet|internode|aussiebb|proton(?:mail)?)\./i;

/**
 * Reads new mail in the outreach mailbox. A bounce naming one of our contacts,
 * or any message from a contact's address (or, for a business domain, from
 * that domain) stops the sequence; opt-out wording or a bounce suppresses.
 */
export async function processInbox(store: LeadStore, deps: OutreachDeps, state: State, now: Date): Promise<string[]> {
  const log: string[] = [];
  const contacts = store.contacts();
  if (!contacts.length) return log;
  const msgs = await deps.inbox(state.lastUid);
  for (const m of msgs.sort((a, b) => a.uid - b.uid)) {
    state.lastUid = Math.max(state.lastUid, m.uid);
    const from = m.from.toLowerCase();
    const bounce = BOUNCE_FROM.test(from) || BOUNCE_SUBJECT.test(m.subject);
    const body = `${m.subject}\n${m.raw}`.toLowerCase();
    const hits = new Set<string>();
    for (const c of contacts) {
      const addr = c.email.toLowerCase();
      const domain = addr.split("@")[1];
      if (bounce ? body.includes(addr) : from === addr || (!FREE_MAIL.test(addr) && from.endsWith(`@${domain}`))) hits.add(c.leadId);
    }
    for (const leadId of hits) {
      if (store.events(leadId).some((e) => e.type === "suppress")) continue;
      const optOut = bounce || OPT_OUT.test(`${m.subject.replace(/^\s*(?:re|fwd?|aw):\s*/i, "")}\n${ownWords(m.text)}`);
      store.appendEvent({ type: "reply", leadId, at: now.toISOString(), bounce, optOut, by: "outreach" });
      for (const q of store.queue().filter((x) => x.leadId === leadId && !["posted", "rejected", "cancelled"].includes(x.status))) {
        transition(store, q.key, "cancelled", "outreach", now, bounce ? "bounced" : "they replied");
      }
      if (optOut) {
        const reason = bounce ? "bounced" : "replied with an opt-out";
        store.appendEvent({ type: "suppress", leadId, at: now.toISOString(), reason, dueBy: now.toISOString(), by: "outreach" });
        const lines = await syncSuppression(store.contacts(leadId).map((c) => c.email), reason);
        log.push(`${leadId}: ${reason}; ${lines.join("; ")}`);
      } else log.push(`${leadId}: replied (sequence stopped; answer it yourself)`);
    }
  }
  return log;
}

/** Approves every pending email in the queue. Used by `outreach approve-batch` (the owner's one click) and by auto mode. */
export async function approveBatch(store: LeadStore, by: string, now: Date): Promise<{ approved: string[]; failed: string[] }> {
  const approved: string[] = [];
  const failed: string[] = [];
  for (const q of store.queue().filter((x) => x.status === "pending_review" && !x.hold && x.step !== "letter" && x.step !== "call")) {
    try {
      await gatedTransition(store, q.key, "approved", by, now, { confirmed: true, note: "batch approval; the finding is re-checked on their live site at send time" });
      approved.push(q.key);
    } catch (err) {
      failed.push(`${q.key}: ${(err as Error).message.split("\n")[0]}`);
    }
  }
  return { approved, failed };
}

export const BOUNCE_WINDOW_DAYS = 14;

/** Bounces against sends over the last 14 days. Paused at two or more bounces above `max` of sends. */
export function bounceBrake(store: LeadStore, now: Date, max = 0.02): { paused: boolean; sends: number; bounces: number } {
  const since = now.getTime() - BOUNCE_WINDOW_DAYS * 86_400_000;
  const recent = store.events().filter((e) => Date.parse(e.at) >= since && Date.parse(e.at) <= now.getTime());
  const sends = recent.filter((e) => e.type === "email_sent").length;
  const bounces = recent.filter((e) => e.type === "reply" && e.bounce).length;
  return { paused: bounces >= 2 && bounces / Math.max(sends, 1) > max, sends, bounces };
}

/** The alert for replies that need an answer now: lead codes and sites only, as in the daily summary. */
export function replyAlert(store: LeadStore, inboxLog: string[]): { subject: string; text: string } | null {
  const ids = inboxLog.map((l) => l.match(/^(\S+): replied \(sequence stopped/)?.[1]).filter((x): x is string => !!x);
  if (!ids.length) return null;
  const rows = ids.map((id) => {
    const l = store.getLead(id);
    return `  ${l ? `${l.code} ${l.site.finalUrl ?? ""}`.trim() : id}`;
  });
  return {
    subject: `Outreach reply: ${ids.length === 1 ? "an installer" : `${ids.length} installers`} replied`,
    text: [
      "An installer replied to a first-contact email. Their sequence has stopped.",
      "Answer from the outreach mailbox, in the same thread, as soon as you can.",
      "",
      ...rows,
    ].join("\n"),
  };
}

function sentToday(store: LeadStore, now: Date): number {
  const day = sydneyYmd(now);
  return store.events().filter((e) => e.type === "email_sent" && sydneyYmd(new Date(e.at)) === day).length;
}

/** The signal the email quotes is still on their live home page. */
export async function findingStillTrue(store: LeadStore, q: QueueItem, deps: FetchDeps): Promise<boolean> {
  const lead = store.getLead(q.leadId);
  if (!lead?.site.finalUrl || !q.signal) return false;
  try {
    const page = await safeGet(lead.site.finalUrl, deps);
    return page.status < 400 && detectSignals(page.html, new Date().toISOString()).some((s) => s.id === q.signal);
  } catch {
    return false;
  }
}

export interface TickResult {
  status: string;
  sent?: string;
  inbox: string[];
}

/**
 * One step of the outreach loop. `queueDue` queues first emails and follow-ups
 * (the CLI passes the same builders `emails` and `followups` use).
 */
export async function tick(store: LeadStore, cfg: OutreachConfig, deps: OutreachDeps, now: Date, queueDue: () => Promise<string[]>): Promise<TickResult> {
  const state = loadState();
  const inbox = cfg.smtp.user && cfg.smtp.pass ? await processInbox(store, deps, state, now) : [];
  const alert = replyAlert(store, inbox);
  if (alert) await deps.notify(alert.subject, alert.text);
  const done = (status: string, sent?: string): TickResult => {
    saveState(state);
    return { status, inbox, ...(sent ? { sent } : {}) };
  };

  if (cfg.mode === "off") return done("off: LEADGEN_AUTOSEND is not set to batch or auto, so nothing is approved or sent");
  if (!cfg.smtp.user || !cfg.smtp.pass) return done("not configured: OUTREACH_SMTP_USER and OUTREACH_SMTP_PASS are needed");
  if (!cfg.dkimSelector || !cfg.domain) return done("not configured: OUTREACH_DKIM_SELECTOR (and OUTREACH_DOMAIN) are needed for the pre-send DNS check");

  const day = sydneyYmd(now);
  if (!sendingHoursOk(now)) {
    if (state.summaryDay !== day && state.sendingDays.includes(day)) {
      await deps.notify(`Outreach summary ${day}`, summary(store, day));
      state.summaryDay = day;
    }
    return done("outside sending hours (Mon-Fri 09:00-17:00 Sydney time, no public holidays)");
  }

  const brake = bounceBrake(store, now, cfg.bounceMax);
  if (brake.paused) {
    const why = `${brake.bounces} bounces in ${brake.sends} sends over ${BOUNCE_WINDOW_DAYS} days, above ${Math.round((cfg.bounceMax ?? 0.02) * 1000) / 10}%`;
    if (state.brakeNotifiedDay !== day) {
      await deps.notify(`Outreach paused: ${why}`, `Sending is paused: ${why}. It resumes by itself once the rate falls below the limit.\n\nCheck the bounced addresses in the daily summary, and the outreach mailbox's health (Google Postmaster Tools, a placement test) before then. To stop for good, set LEADGEN_AUTOSEND to off.`);
      state.brakeNotifiedDay = day;
    }
    return done(`paused: ${why}`);
  }

  // Any open incident (a failed suppression, a failed sync) stops sending until someone closes it.
  const open = openIncidents(store);
  if (open.length) return done(`paused: open incident (${open[0].scope}): ${open[0].detail.replace(/[^\s@<>()"']+@[^\s@<>()"']+/g, "[address]")}`);

  if (state.dns?.day !== day) {
    const r = await deps.dnsOk(cfg.domain, cfg.dkimSelector);
    state.dns = { day, ...r };
  }
  if (!state.dns.ok) return done(`DNS check failed for ${cfg.domain}: ${state.dns.detail}`);

  await queueDue();
  const autoNow = cfg.mode === "auto" && state.sendingDays.filter((d) => d !== day).length >= cfg.batchDays && autoApprovalAllowed(store);
  if (autoNow) await approveBatch(store, "outreach-auto", now);
  else if (!state.batchApproved.includes(day) && store.queue().some((q) => q.status === "pending_review")) {
    return done(`waiting for today's batch approval: npm run leads -- outreach approve-batch --by Basem (${store.queue().filter((q) => q.status === "pending_review").length} pending)`);
  }

  if (sentToday(store, now) >= cfg.dailyCap) return done(`daily cap reached (${cfg.dailyCap})`);
  if (state.nextSendAfter && now < new Date(state.nextSendAfter)) return done(`next send after ${state.nextSendAfter}`);

  const ready = store.queue().filter((q) => q.status === "approved" && ["email", "followup1", "followup2"].includes(q.step)).sort((a, b) => (a.updatedAt < b.updatedAt ? -1 : 1));
  for (const q of ready) {
    if (store.events(q.leadId).some((e) => e.type === "suppress" || e.type === "reply")) {
      transition(store, q.key, "cancelled", "outreach", now, "suppressed or replied before sending");
      continue;
    }
    if (q.step === "email" && weeklyLetterCount(store, now) >= weeklyCap()) return done(`weekly cap reached (${weeklyCap()})`);
    if (!q.lint?.ok || q.lint.draftSha !== draftSha(q.draft)) {
      transition(store, q.key, "cancelled", "outreach", now, "no passing lint on the current draft");
      continue;
    }
    if (!(await findingStillTrue(store, q, deps.fetch))) {
      transition(store, q.key, "cancelled", "outreach", now, "the finding is no longer true on their live site");
      continue;
    }
    const to = (q.draft.match(/^to:\s*(.+)$/m)?.[1] ?? "").trim();
    try {
      await assertNotSuppressed(to);
    } catch (err) {
      // On the list: cancel this one and record it. Could not read the list: stop (fail closed).
      if (!/is on the do-not-contact list/.test((err as Error).message)) throw err;
      store.appendEvent({ type: "suppress", leadId: q.leadId, at: now.toISOString(), reason: "on the site's do-not-contact list", dueBy: now.toISOString(), by: "outreach" });
      transition(store, q.key, "cancelled", "outreach", now, "on the do-not-contact list");
      continue;
    }
    const msg = await readyToSend(q.draft);
    // Never send twice: a recorded attempt without a confirmed send (a crash between the two) stops here for a person to check.
    if (store.events(q.leadId).some((e) => e.type === "send_attempt" && e.key === q.key)) {
      transition(store, q.key, "cancelled", "outreach", now, "an earlier send attempt was not confirmed; check the Sent folder before queueing it again");
      continue;
    }
    store.appendEvent({ type: "send_attempt", leadId: q.leadId, at: now.toISOString(), key: q.key, by: "outreach" });
    await deps.persist?.();
    const { createUnsubscribeToken, listUnsubscribeHeaders } = await import("../../src/lib/unsubscribe");
    await deps.sendMail({ from: `GrowVera <${cfg.smtp.user}>`, to: msg.to, subject: msg.subject, text: msg.text, headers: listUnsubscribeHeaders(createUnsubscribeToken(msg.to), cfg.smtp.user) });
    transition(store, q.key, "posted", "outreach", now, `sent automatically from ${cfg.smtp.user}`);
    const [lo, hi] = cfg.gapMinutes;
    state.lastSentAt = now.toISOString();
    state.nextSendAfter = new Date(now.getTime() + (lo + deps.random() * (hi - lo)) * 60_000).toISOString();
    if (!state.sendingDays.includes(day)) state.sendingDays.push(day);
    return done("sent", q.key);
  }
  return done("nothing approved to send");
}

/** The owner's one click for today's batch (batch mode, and auto mode's first LEADGEN_BATCH_DAYS sending days). */
export async function ownerApprovesToday(store: LeadStore, by: string, now: Date) {
  const state = loadState();
  const r = await approveBatch(store, by, now);
  const day = sydneyYmd(now);
  if (!state.batchApproved.includes(day)) state.batchApproved.push(day);
  saveState(state);
  return r;
}

/** Daily summary for NOTIFY_TO: what went, what was skipped and why, replies. Lead codes and sites only. */
export function summary(store: LeadStore, day: string): string {
  const today = store.events().filter((e) => sydneyYmd(new Date(e.at)) === day);
  const code = (id: string) => {
    const l = store.getLead(id);
    return l ? `${l.code} ${l.site.finalUrl ?? ""}`.trim() : id;
  };
  const lines = [`Outreach ${day}`, ""];
  const sent = today.filter((e) => e.type === "email_sent");
  lines.push(`Sent (${sent.length}):`, ...sent.map((e) => `  ${code(e.leadId)}  ${(e as { step: string }).step}`), "");
  const replies = today.filter((e) => e.type === "reply") as Extract<typeof today[number], { type: "reply" }>[];
  lines.push(`Replies and bounces (${replies.length}):`, ...replies.map((e) => `  ${code(e.leadId)}  ${e.bounce ? "bounced" : e.optOut ? "opted out" : "REPLIED: answer it yourself"}`), "");
  const skipped = today.filter((e) => e.type === "collect" && !e.accepted) as Extract<typeof today[number], { type: "collect" }>[];
  lines.push(`Skipped by the collector (${skipped.length}):`, ...skipped.map((e) => `  ${code(e.leadId)}  ${e.reason}`), "");
  const cancelled = store.queue().filter((q) => q.status === "cancelled" && sydneyYmd(new Date(q.updatedAt)) === day);
  lines.push(`Cancelled before sending (${cancelled.length}):`, ...cancelled.map((q) => `  ${code(q.leadId)}  ${q.history.at(-1)?.note ?? ""}`));
  lines.push("", costLine());
  return lines.join("\n");
}

/** The real dependencies: Zoho SMTP and IMAP, scripts/cutover-verify.mjs for DNS, src/lib/notify for the summary. */
export async function realDeps(cfg: OutreachConfig): Promise<OutreachDeps> {
  return {
    async sendMail(m) {
      const nodemailer = (await import("nodemailer")).default;
      const t = nodemailer.createTransport({ host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.port === 465, auth: { user: cfg.smtp.user, pass: cfg.smtp.pass } });
      await t.sendMail({ from: m.from, to: m.to, subject: m.subject, text: m.text, headers: m.headers });
    },
    async inbox(afterUid) {
      const { ImapFlow } = await import("imapflow");
      const client = new ImapFlow({ host: cfg.imap.host, port: cfg.imap.port, secure: true, auth: { user: cfg.smtp.user, pass: cfg.smtp.pass }, logger: false });
      await client.connect();
      const { simpleParser } = await import("mailparser");
      const out: InboxMessage[] = [];
      const lock = await client.getMailboxLock("INBOX", { readOnly: true });
      try {
        for await (const m of client.fetch(`${afterUid + 1}:*`, { uid: true, envelope: true, source: { maxLength: 64_000 } }, { uid: true })) {
          if (m.uid <= afterUid) continue;
          const raw = m.source?.toString("utf8") ?? "";
          const parsed = await simpleParser(m.source ?? Buffer.from(""));
          out.push({ uid: m.uid, from: m.envelope?.from?.[0]?.address ?? "", subject: m.envelope?.subject ?? "", text: parsed.text ?? "", raw });
        }
      } finally {
        lock.release();
        await client.logout();
      }
      return out;
    },
    async dnsOk(domain, selector) {
      const r = spawnSync(process.execPath, ["scripts/cutover-verify.mjs", "https://www.growvera.com.au", "--skip-apex", "--domain", domain, "--dkim-selector", selector], { encoding: "utf8", timeout: 60_000 });
      const row = (name: string) => new RegExp(`^\\| ${name} \\| PASS \\|`, "m").test(r.stdout ?? "");
      const ok = row("SPF") && row("DMARC") && row("DKIM");
      return { ok, detail: ok ? "SPF, DKIM and DMARC pass" : (r.stdout ?? "").split("\n").filter((l) => /\| (SPF|DMARC|DKIM|MX \(Zoho\)) \|/.test(l)).join(" ") || "cutover-verify did not run" };
    },
    async notify(subject, text) {
      const { notifyFounder } = await import("../../src/lib/notify");
      return notifyFounder(subject, text);
    },
    fetch: defaultDeps,
    random: Math.random,
  };
}
