/**
 * Running cost of GrowVera in Australian dollars (owner request, 11 Dec 2026:
 * "I want it to give me a running cost (AUD)").
 *
 * One ledger of every tool and fee the business pays or plans to pay. `npm run
 * costs` prints it, and the outreach daily summary carries the monthly total.
 *
 * Rules:
 * - Prices are re-checked before they are quoted anywhere public. Each line
 *   says where its price came from and when it was checked.
 * - `amount: null` means the owner has not confirmed the price or plan. The
 *   total says how many lines are unconfirmed; it never guesses them.
 * - USD lines convert at USD_TO_AUD. Update the rate and its date together.
 */

export const USD_TO_AUD = 1.51;
export const FX_CHECKED_ON = "2026-12-11"; // about 0.66 USD per AUD in early Dec 2026 (web search; check a live quote)

export type CostStatus = "active" | "planned" | "parked";
export type Cadence = "monthly" | "annual" | "one_off" | "per_unit" | "percent";

export interface CostLine {
  id: string;
  name: string;
  /** What it is for, in a few words. */
  role: string;
  status: CostStatus;
  cadence: Cadence;
  /** In `currency`. For per_unit: price per unit. For percent: the percentage (1.7 = 1.7%). Null = owner to confirm. */
  amount: number | null;
  currency: "AUD" | "USD";
  /** per_unit: what one unit is. percent: the fixed fee per payment, AUD. */
  unit?: string;
  fixedFeeAud?: number;
  /** per_unit: units free each month before charging starts. */
  freePerMonth?: number;
  /** Where the price came from, and when it was checked (YYYY-MM-DD). */
  source: string;
  checkedOn: string;
  note?: string;
}

export const COSTS: readonly CostLine[] = [
  // Active: paid or in use today
  { id: "cloudflare-workers", name: "Cloudflare Workers Paid", role: "hosts growvera.com.au, D1 CRM", status: "active", cadence: "monthly", amount: 5, currency: "USD", source: "docs/growth/handover.md (owner already pays)", checkedOn: "2026-12-10", note: "Shared with the owner's other Workers" },
  { id: "zoho-mail", name: "Zoho Mail (help@ and admin mailboxes)", role: "client email, alerts", status: "active", cadence: "monthly", amount: null, currency: "AUD", source: "owner to confirm plan and seats", checkedOn: "2026-12-11" },
  { id: "domain-growvera", name: "growvera.com.au domain", role: "main domain", status: "active", cadence: "annual", amount: null, currency: "AUD", source: "owner to confirm registrar renewal price", checkedOn: "2026-12-11" },
  { id: "claude", name: "Claude plan", role: "builds and runs the system", status: "active", cadence: "monthly", amount: null, currency: "USD", source: "owner to confirm plan", checkedOn: "2026-12-11" },
  { id: "ovh-vps", name: "OVH VPS", role: "SerpBear rank tracking (planned), freellmapi", status: "active", cadence: "monthly", amount: null, currency: "AUD", source: "owner to confirm", checkedOn: "2026-12-11", note: "Shared with other projects" },
  { id: "airtable", name: "Airtable Free", role: "CRM until the D1 switch", status: "active", cadence: "monthly", amount: 0, currency: "AUD", source: "docs/growth/lead-engine-diagnosis.md", checkedOn: "2026-12-10", note: "Free plan caps API calls; Team is about US$20 a seat a month if needed" },
  { id: "cal-com", name: "Cal.com Free", role: "booking calls", status: "active", cadence: "monthly", amount: 0, currency: "AUD", source: "docs/STACK.md", checkedOn: "2026-12-10" },
  { id: "github", name: "GitHub (public repo, Actions)", role: "code, CI, outreach schedule", status: "active", cadence: "monthly", amount: 0, currency: "AUD", source: "public repositories get free Actions minutes", checkedOn: "2026-12-11" },
  { id: "places-api", name: "Google Places API (New) Text Search Enterprise", role: "finding installers", status: "active", cadence: "per_unit", amount: 35 / 1000, currency: "USD", unit: "search", freePerMonth: 1000, source: "developers.google.com/maps/billing-and-pricing/pricing (via search)", checkedOn: "2026-12-11", note: "Expected use about 150-290 a month, inside the free 1,000" },
  { id: "stripe", name: "Stripe card fees (domestic)", role: "client payments", status: "active", cadence: "percent", amount: 1.7, currency: "AUD", fixedFeeAud: 0.3, source: "stripe.com/au/payments/pricing (via search)", checkedOn: "2026-12-11", note: "A cut to 1.65% is announced; sources disagree on the date" },
  { id: "composio", name: "Composio / AnyAPI calls", role: "research, transcripts, SEO data", status: "active", cadence: "per_unit", amount: 0.002, currency: "USD", unit: "call", source: "Composio instant-account charges seen 11 Dec 2026 (US$0.0005-0.0017)", checkedOn: "2026-12-11" },
  { id: "muapi", name: "MUAPI image generation", role: "site visuals", status: "active", cadence: "per_unit", amount: 0.09, currency: "USD", unit: "image", source: "handover.md (gpt-image-2)", checkedOn: "2026-12-10" },

  // Planned: needed before automatic outreach is switched on
  { id: "outreach-domain", name: "Outreach domain", role: "separate sending domain (owner decision 10 Dec 2026)", status: "planned", cadence: "annual", amount: null, currency: "AUD", source: "owner to choose registrar and name", checkedOn: "2026-12-11", note: "A .com.au needs the ABN; registrar prices vary" },
  { id: "outreach-mailbox", name: "Google Workspace Business Starter (1 outreach mailbox)", role: "sends first-contact email", status: "planned", cadence: "monthly", amount: 11.8, currency: "AUD", source: "workspace.google.com/intl/en_au/pricing (via search), flexible plan; A$9.90 on annual", checkedOn: "2026-12-11", note: "Zoho Mail's usage policy bans marketing and automated email, so outreach should not use Zoho" },
  { id: "instantly-growth", name: "Instantly Growth (outreach sending)", role: "automatic first contact (AGENTS.md outreach rule)", status: "planned", cadence: "monthly", amount: 47, currency: "USD", source: "docs/research/2026-12-ws4-sending-stack.md (instantly.ai/pricing)", checkedOn: "2026-12-11", note: "Owner-gated purchase. 5,000 emails and 1,000 uploaded contacts a month; Hypergrowth is US$107" },
  { id: "inboxkit-inboxes", name: "InboxKit Google inboxes (10 at US$3)", role: "sending inboxes on the outreach domains", status: "planned", cadence: "monthly", amount: 30, currency: "USD", source: "docs/research/2026-12-ws4-sending-stack.md (inboxkit.com/pricing)", checkedOn: "2026-12-11", note: "Owner-gated purchase. US$2.50 each on annual billing" },
  { id: "dataforseo", name: "DataForSEO (SerpBear rank tracking)", role: "Google positions for GrowVera and clients", status: "planned", cadence: "monthly", amount: 1.82, currency: "USD", source: "docs/growth/handover.md: 30 keywords daily; US$50 minimum top-up", checkedOn: "2026-12-10", note: "About US$2.40 a month more per 40-keyword client" },

  // Parked: owner decided against for now
  { id: "postage", name: "Posted letters", role: "first contact by post", status: "parked", cadence: "per_unit", amount: 1.85, currency: "AUD", unit: "letter", source: "handover.md (Australia Post small letter from 1 Sep 2026)", checkedOn: "2026-12-10" },
  { id: "dnc-register", name: "Do Not Call Register", role: "cold calls", status: "parked", cadence: "annual", amount: 0, currency: "AUD", source: "handover.md: Type A free for 500 numbers a year", checkedOn: "2026-12-10" },
];

export interface Usage {
  /** Units used this month, by cost id (per_unit lines). */
  units?: Record<string, number>;
  /** Client payments taken this month, AUD, and how many (percent lines). */
  paymentsAud?: number;
  paymentCount?: number;
}

export interface CostRow {
  id: string;
  name: string;
  status: CostStatus;
  monthlyAud: number | null;
}

export interface RunningCost {
  rows: CostRow[];
  /** Known monthly total, AUD, for the statuses asked for. */
  totalAud: number;
  /** Lines whose price the owner has not confirmed (not in the total). */
  unconfirmed: string[];
}

const toAud = (amount: number, currency: "AUD" | "USD") => (currency === "USD" ? amount * USD_TO_AUD : amount);
const round2 = (n: number) => Math.round(n * 100) / 100;

/** The monthly AUD cost of one line, given this month's usage. Null if the price is unconfirmed. */
export function monthlyAud(line: CostLine, usage: Usage = {}): number | null {
  if (line.amount === null) return null;
  switch (line.cadence) {
    case "monthly":
      return round2(toAud(line.amount, line.currency));
    case "annual":
      return round2(toAud(line.amount, line.currency) / 12);
    case "one_off":
      return 0;
    case "per_unit": {
      const used = usage.units?.[line.id] ?? 0;
      const billable = Math.max(0, used - (line.freePerMonth ?? 0));
      return round2(toAud(line.amount * billable, line.currency));
    }
    case "percent":
      return round2(((usage.paymentsAud ?? 0) * line.amount) / 100 + (usage.paymentCount ?? 0) * (line.fixedFeeAud ?? 0));
  }
}

/** The running monthly cost for the given statuses (default: what is active today). */
export function runningCost(usage: Usage = {}, statuses: readonly CostStatus[] = ["active"], ledger: readonly CostLine[] = COSTS): RunningCost {
  const rows = ledger.filter((l) => statuses.includes(l.status)).map((l) => ({ id: l.id, name: l.name, status: l.status, monthlyAud: monthlyAud(l, usage) }));
  return {
    rows,
    totalAud: round2(rows.reduce((s, r) => s + (r.monthlyAud ?? 0), 0)),
    unconfirmed: rows.filter((r) => r.monthlyAud === null).map((r) => r.id),
  };
}

export const formatAudCents = (n: number) => `A$${n.toFixed(2)}`;

/** One line for the daily summary email. */
export function costLine(usage: Usage = {}): string {
  const now = runningCost(usage, ["active"]);
  const withPlanned = runningCost(usage, ["active", "planned"]);
  const unconf = withPlanned.unconfirmed.length;
  return `Running cost: ${formatAudCents(now.totalAud)} a month known today, ${formatAudCents(withPlanned.totalAud)} with outreach set up${unconf ? ` (${unconf} prices unconfirmed: ${withPlanned.unconfirmed.join(", ")})` : ""}. Details: npm run costs`;
}
