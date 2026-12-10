/**
 * When each touch is due. Calendar days and hours are Australia/Sydney.
 */

import type { LeadStore } from "./store";
import type { LeadEvent, Step } from "./types";

export const CALL_WINDOW = { fromDay: 4, toDay: 6 };
export const DNC_MAX_AGE_DAYS = 30;
const FOLLOWUP1_DAY = 3;
const FOLLOWUP2_DAY = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

export const NATIONAL_PUBLIC_HOLIDAYS_2026_2027: string[] = [
  "2026-12-25",
  "2026-12-26",
  "2026-12-28",
  "2027-01-01",
  "2027-01-26",
  "2027-03-26",
  "2027-03-29",
  "2027-04-25",
  "2027-04-26",
  "2027-12-25",
  "2027-12-27",
  "2027-12-28",
];

export interface Touch {
  key: string;
  leadId: string;
  step: Step;
  reason: string;
}

export interface DueTouches {
  due: Touch[];
  blocked: Touch[];
}

const sydneyParts = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  weekday: "short",
  hourCycle: "h23",
});

/** YYYY-MM-DD of the Sydney calendar day containing `date`. */
export function sydneyYmd(date: Date): string {
  const p = Object.fromEntries(sydneyParts.formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Whole Sydney calendar days from `from` to `to` (UTC-based day numbers, so DST cannot skew it). */
function sydneyDayDiff(to: Date, from: Date): number {
  const dayNum = (d: Date) => {
    const [y, m, day] = sydneyYmd(d).split("-").map(Number);
    return Date.UTC(y, m - 1, day) / DAY_MS;
  };
  return dayNum(to) - dayNum(from);
}

function isHoliday(date: Date): boolean {
  return NATIONAL_PUBLIC_HOLIDAYS_2026_2027.includes(sydneyYmd(date));
}

function sydneyWeekdayAndMinutes(date: Date): { weekday: string; minutes: number } {
  const p = Object.fromEntries(sydneyParts.formatToParts(date).map((x) => [x.type, x.value]));
  return { weekday: p.weekday, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** Mon-Fri 09:00-20:00, Sat 09:00-17:00, never Sunday or a listed public holiday (Sydney time). */
export function callingHoursOk(date: Date): boolean {
  if (isHoliday(date)) return false;
  const { weekday, minutes } = sydneyWeekdayAndMinutes(date);
  if (weekday === "Sun") return false;
  if (weekday === "Sat") return minutes >= 9 * 60 && minutes < 17 * 60;
  return minutes >= 9 * 60 && minutes < 20 * 60;
}

/** Adds n business days (Mon-Fri, excluding listed holidays), keeping the time of day. */
export function addBusinessDays(from: Date, n: number): Date {
  let d = new Date(from.getTime());
  let remaining = n;
  while (remaining > 0) {
    d = new Date(d.getTime() + DAY_MS);
    const { weekday } = sydneyWeekdayAndMinutes(d);
    if (weekday !== "Sat" && weekday !== "Sun" && !isHoliday(d)) remaining--;
  }
  return d;
}

function latestOf<T extends LeadEvent>(events: LeadEvent[], pred: (e: LeadEvent) => e is T): T | undefined {
  let found: T | undefined;
  for (const e of events) if (pred(e)) found = e;
  return found;
}

export function dueTouches(store: LeadStore, now: Date): DueTouches {
  const due: Touch[] = [];
  const blocked: Touch[] = [];
  const queue = store.queue();
  const queued = new Set(queue.map((q) => q.key));

  for (const lead of store.leads()) {
    const events = store.events(lead.id);
    const suppressed = events.some((e) => e.type === "suppress");
    const callResults = events.flatMap((e) => (e.type === "call" ? [e.result] : []));
    if (suppressed || callResults.includes("no") || callResults.includes("do_not_contact")) continue;

    const letter = queue.find((q) => q.key === `${lead.id}:letter`);
    const emailItem = queue.find((q) => q.key === `${lead.id}:email`);

    // Phone call: days 4-6 after the letter is posted, with a fresh DNC wash.
    const callKey = `${lead.id}:call`;
    if (letter?.status === "posted" && letter.postedAt && !queued.has(callKey)) {
      const days = sydneyDayDiff(now, new Date(letter.postedAt));
      if (days >= CALL_WINDOW.fromDay && days <= CALL_WINDOW.toDay) {
        const maxAge = DNC_MAX_AGE_DAYS * DAY_MS;
        const freshWashes = events.filter(
          (e): e is Extract<LeadEvent, { type: "dnc_wash" }> =>
            e.type === "dnc_wash" && now.getTime() - Date.parse(e.at) <= maxAge,
        );
        const latestWash = freshWashes[freshWashes.length - 1];
        const touch = { key: callKey, leadId: lead.id, step: "call" as Step };
        if (!latestWash) {
          blocked.push({ ...touch, reason: "no DNC wash in the last 30 days" });
        } else if (latestWash.onRegister) {
          blocked.push({ ...touch, reason: "number is on the Do Not Call Register" });
        } else {
          due.push({ ...touch, reason: `day ${days} after the letter, DNC wash clear` });
        }
      }
    }

    // Email: only after consent for the email channel, never before.
    const consent = latestOf(events, (e): e is Extract<LeadEvent, { type: "consent" }> => e.type === "consent" && e.channel === "email");
    if (!consent || !consent.granted) continue;

    const emailKey = `${lead.id}:email`;
    if (!queued.has(emailKey)) {
      due.push({ key: emailKey, leadId: lead.id, step: "email", reason: "email consent granted" });
    } else if (emailItem?.status === "posted" && emailItem.postedAt) {
      const days = sydneyDayDiff(now, new Date(emailItem.postedAt));
      const f1 = `${lead.id}:followup1`;
      const f2 = `${lead.id}:followup2`;
      if (days >= FOLLOWUP1_DAY && !queued.has(f1)) {
        due.push({ key: f1, leadId: lead.id, step: "followup1", reason: `${days} days after the email` });
      }
      if (days >= FOLLOWUP2_DAY && !queued.has(f2)) {
        due.push({ key: f2, leadId: lead.id, step: "followup2", reason: `${days} days after the email` });
      }
    }
  }
  return { due, blocked };
}

/** Share of letter items held for lack of a postal address. */
export function heldShare(store: LeadStore): { held: number; total: number; share: number } {
  const letters = store.queue().filter((q) => q.step === "letter");
  const held = letters.filter((q) => q.hold).length;
  const total = letters.length;
  return { held, total, share: total === 0 ? 0 : held / total };
}
