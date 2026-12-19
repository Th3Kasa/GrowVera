/**
 * Delivery stage definitions for each GrowVera service, as DATA ONLY. Change a stage here (name, owner, doneWhen,
 * timeBox) and new engagements pick it up; engagements already started keep the rows they were seeded with.
 * No logic lives in this file: src/lib/clientCrm.ts turns it into stage rows and due dates.
 *
 * timeBox: how long the stage may take, counted from the previous dated stage's due date (the first dated stage counts
 * from the engagement StartDate). `bd` = business days (Monday to Friday, Sydney), `d` = calendar days. null = no due
 * date (waiting on a client action or a payment, or a recurring job). Public holidays are not modelled.
 *
 * Privacy: this file is in a public repo. It holds the shape of the work only, never a client name.
 */

export type TimeBox = { amount: number; unit: "bd" | "d" } | null;

export interface StageDef {
  /** Unique within an engagement, e.g. "R2". Stored in EngagementStages.Stage. */
  id: string;
  name: string;
  owner: string;
  /** The evidence that makes the stage done. */
  doneWhen: string;
  timeBox: TimeBox;
}

export type ServiceKey = "sale" | "setup" | "ads" | "reply" | "local" | "web" | "booking" | "engine";
export type Billing = "one-off" | "monthly";

export interface ServiceDef {
  key: ServiceKey;
  label: string;
  billing: Billing;
  /** Target for the whole engagement, in business days from StartDate (fills TargetDate when none is given). */
  targetBusinessDays?: number;
  stages: StageDef[];
}

const bd = (amount: number): TimeBox => ({ amount, unit: "bd" });
const d = (amount: number): TimeBox => ({ amount, unit: "d" });

/** Sale stages: every client, once. Created with the client as a "sale" engagement. */
const SALE: StageDef[] = [
  { id: "S1", name: "Lead logged", owner: "Basem", doneWhen: "In the CRM with a source", timeBox: d(0) },
  { id: "S2", name: "Call booked", owner: "Basem", doneWhen: "Growth Call held", timeBox: d(7) },
  { id: "S3", name: "Scope sent", owner: "Basem", doneWhen: "Written scope with service, price and budget sent (2 business days after the call)", timeBox: bd(2) },
  { id: "S4", name: "Paid", owner: "Basem", doneWhen: "Stripe payment received", timeBox: null },
  { id: "S5", name: "Onboarding sent", owner: "Basem", doneWhen: "Access request and intake form sent (1 business day after payment)", timeBox: bd(1) },
];

/** Automatic Reply and Booking Setup (one-off, target 10 business days). Quote Visit Booking uses the same list. */
const SETUP: StageDef[] = [
  { id: "R1", name: "Access in", owner: "Basem", doneWhen: "All access invites accepted, no passwords shared", timeBox: bd(3) },
  { id: "R2", name: "Booking link built", owner: "Basem", doneWhen: "Client-owned Cal.com, event type set up, test booking passes", timeBox: bd(2) },
  { id: "R3", name: "Auto reply built", owner: "Basem", doneWhen: "Email reply with booking link, sender name and STOP option", timeBox: bd(2) },
  { id: "R4", name: "End-to-end test", owner: "Basem", doneWhen: "Timed test enquiry; reply time and booking recorded as evidence", timeBox: bd(1) },
  { id: "R5", name: "Handover", owner: "Basem", doneWhen: "Walkthrough held and the client confirms it is live in writing", timeBox: bd(1) },
  { id: "R6", name: "Day-14 check", owner: "Basem", doneWhen: "Still working; upsell offered (14 days after handover)", timeBox: d(14) },
];

const ADS: StageDef[] = [
  { id: "A1", name: "Scope and budget agreed", owner: "Basem", doneWhen: "Scope and budget agreed in writing", timeBox: null },
  { id: "A2", name: "Access in", owner: "Basem", doneWhen: "Client ad accounts and client card in place", timeBox: null },
  { id: "A3", name: "Tracking set up", owner: "Basem", doneWhen: "Conversion or booking event tested", timeBox: null },
  { id: "A4", name: "Ads drafted and approved", owner: "Basem", doneWhen: "Ads drafted and approved in writing", timeBox: null },
  { id: "A5", name: "Live", owner: "Basem", doneWhen: "Ads are running", timeBox: null },
  { id: "A6", name: "Checkpoints done", owner: "Basem", doneWhen: "Day-3, day-7 and day-14 checkpoints done", timeBox: null },
  { id: "A7", name: "Monthly report sent", owner: "Basem", doneWhen: "Report sent by the 3rd business day of the month", timeBox: null },
];

const REPLY: StageDef[] = [
  { id: "F1", name: "Lead sources mapped", owner: "Basem", doneWhen: "Every place enquiries arrive is listed", timeBox: null },
  { id: "F2", name: "First reply live", owner: "Basem", doneWhen: "First reply approved and live for each source", timeBox: null },
  { id: "F3", name: "Follow-up sequence live", owner: "Basem", doneWhen: "Follow-up sequence approved and live", timeBox: null },
  { id: "F4", name: "Test through each source", owner: "Basem", doneWhen: "A test enquiry sent through each source and the reply seen", timeBox: null },
  { id: "F5", name: "Monthly check and report", owner: "Basem", doneWhen: "Monthly check done and report sent", timeBox: null },
];

const LOCAL: StageDef[] = [
  { id: "L1", name: "GBP access", owner: "Basem", doneWhen: "Google Business Profile access granted to GrowVera", timeBox: null },
  { id: "L2", name: "Profile audit", owner: "Basem", doneWhen: "Profile audit written up", timeBox: null },
  { id: "L3", name: "Fixes approved and applied", owner: "Basem", doneWhen: "Fixes approved by the client and applied", timeBox: null },
  { id: "L4", name: "Review request flow live", owner: "Basem", doneWhen: "Review request flow live, sent only to customers who consented", timeBox: null },
  { id: "L5", name: "Monthly check and report", owner: "Basem", doneWhen: "Monthly check done and report sent", timeBox: null },
];

const WEB: StageDef[] = [
  { id: "W1", name: "Brief and facts collected", owner: "Basem", doneWhen: "Brief and every fact the page will state collected from the client", timeBox: null },
  { id: "W2", name: "Draft built", owner: "Basem", doneWhen: "Draft built", timeBox: null },
  { id: "W3", name: "Claims check passed", owner: "Basem", doneWhen: "Claims check passed", timeBox: null },
  { id: "W4", name: "Client approval", owner: "Basem", doneWhen: "Client approval in writing", timeBox: null },
  { id: "W5", name: "Launched", owner: "Basem", doneWhen: "Page is live", timeBox: null },
  { id: "W6", name: "Post-launch check", owner: "Basem", doneWhen: "Checked 7 days after launch", timeBox: d(7) },
];

/** The recurring monthly cycle stage id is "M1-YYYY-MM" (one per active month); see src/lib/clientCrm.ts. */
export const MONTHLY_CYCLE: Omit<StageDef, "id"> & { idPrefix: string } = {
  idPrefix: "M1",
  name: "Monthly cycle",
  owner: "Basem",
  doneWhen: "This month's work and report for the service are done",
  timeBox: null,
};

export const SERVICES: Record<ServiceKey, ServiceDef> = {
  sale: { key: "sale", label: "Sale", billing: "one-off", stages: SALE },
  setup: { key: "setup", label: "Automatic Reply and Booking Setup", billing: "one-off", targetBusinessDays: 10, stages: SETUP },
  ads: { key: "ads", label: "Google & Meta Ads", billing: "monthly", stages: ADS },
  reply: { key: "reply", label: "Reply & Follow-up", billing: "monthly", stages: REPLY },
  local: { key: "local", label: "Local Search", billing: "monthly", stages: LOCAL },
  web: { key: "web", label: "Websites & Landing Pages", billing: "one-off", stages: WEB },
  booking: { key: "booking", label: "Quote Visit Booking", billing: "one-off", targetBusinessDays: 10, stages: SETUP },
  engine: { key: "engine", label: "Enquiry Engine", billing: "monthly", stages: [...SETUP, ...ADS, ...REPLY] },
};

export const SERVICE_KEYS = Object.keys(SERVICES) as ServiceKey[];
/** The services a client can buy (everything but the sale stages, which every client gets once). */
export const SELLABLE_SERVICE_KEYS = SERVICE_KEYS.filter((k) => k !== "sale");
