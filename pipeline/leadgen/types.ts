/**
 * Shared types for the installer lead generation system (docs/growth/PLAN.md).
 *
 * Google Maps Platform Terms 3.2.3(a)(iii) forbid saving business names,
 * addresses or reviews from Places. So a stored Lead holds the Places
 * `placeId` and OUR OWN findings from the installer's website, never Places
 * content. `Candidate` (Places data) lives in memory only.
 *
 * Nothing here may hold an email address: see assertNoEmail in store.ts.
 */

export type Trade = "solar" | "hvac";
export type Corridor = "penrith" | "blacktown" | "campbelltown" | "hills" | "liverpool" | "fairfield" | "centralcoast" | "illawarra";

/** One Places result, IN MEMORY ONLY. Never written to disk. */
export interface Candidate {
  placeId: string;
  name: string;
  phone?: string;
  website?: string;
  address?: string;
  reviewCount?: number;
  rating?: number;
  trade: Trade;
  corridor: Corridor;
}

export type SignalId =
  // quotable: a neutral fact we may state in a letter, with its date
  | "no_tel_link"
  | "no_enquiry_form"
  | "site_unreachable"
  | "site_mismatch"
  // scoring-only: never quoted
  | "ads_tag"
  | "meta_pixel"
  | "gtm";

export interface Signal {
  id: SignalId;
  kind: "quotable" | "scoring";
  /** ISO time of the fetch the signal came from. */
  fetchedAt: string;
  /** Plain, neutral fact (quotable) or note (scoring). */
  detail: string;
}

/** What the installer's own website says about itself. Our finding, safe to store. */
export interface SiteIdentity {
  /** og:site_name, else the <title> before a separator. */
  name?: string;
  /** Phone numbers shown on the site, digits only. */
  phones: string[];
  /** A postal/street address found on the site (contact page or footer), if any. */
  postalAddress?: string;
  /** ABN shown on the site, digits only. */
  abn?: string;
}

export interface SiteCheck {
  fetchedAt: string;
  /** The URL we started from (from Places, in memory) and where we ended. */
  inputUrl?: string;
  finalUrl?: string;
  /** "own" = reachable own site that matches the listing; others disqualify or are findings. */
  status: "own" | "none" | "social" | "unreachable" | "mismatch";
  /** Why the status was given (phone last-7 matched, trade word found, ...). */
  reason: string;
  identity: SiteIdentity;
  signals: Signal[];
  /** Static HTML cannot see tags injected by JavaScript. Always recorded. */
  limits: string[];
}

export type Grade = "A" | "B" | "C" | "D";

export interface ScoreLine {
  rule: string;
  points: number;
  reason: string;
}

export interface Score {
  total: number;
  grade: Grade;
  /** e.g. "capped at C: site unreachable". */
  cap?: string;
  lines: ScoreLine[];
  /** One sentence per lead: why it is (or is not) worth a letter. */
  reason: string;
  disqualified?: string;
}

/** A stored lead. Only placeId comes from Places. */
export interface Lead {
  id: string;
  placeId: string;
  trade: Trade;
  corridor: Corridor;
  /** Prospect code printed on the letter, /audit?c=CODE. */
  code: string;
  site: SiteCheck;
  score: Score;
  /** ABN from ABN Lookup (abn.ts) or their own site, digits only. */
  abn?: string;
  /** Suburb of the search area the lead was found in (our own label, not Places content). */
  suburb?: string;
  /** A = 15-20 hand-picked a week (walk-through offer); B = the automatic weekly batch (docs/growth/first-batch.md). */
  tier?: "A" | "B";
  createdAt: string;
  updatedAt: string;
}

/** What a reply says, decided by code first (replies.ts); anything unclear is treated as an opt-out. */
/** The email 3 variant a lead was sent (sequence.ts): "places_open" offers the trial, "no_places" does not. */
export type Email3Variant = "places_open" | "no_places";

export type ReplyKind = "yes" | "trial" | "not_now" | "no" | "unsubscribe" | "ooo" | "unclear";

export type QueueStatus = "pending_review" | "approved" | "printed" | "posted" | "rejected" | "cancelled";
export type Step = "letter" | "call" | "email" | "followup1" | "followup2";

export interface QueueItem {
  /** `${leadId}:${step}`: unique. */
  key: string;
  leadId: string;
  step: Step;
  status: QueueStatus;
  /** Template version, e.g. site-letter.v1. */
  template: string;
  /** The signal the letter quotes. */
  signal?: SignalId;
  /** Draft text (outreach:lint format), editable until approved. */
  draft: string;
  /**
   * Cold sequence v2 (sending provider): the drafts of email 2 and email 3, in the same lint format as `draft`
   * (email 1). Approved and uploaded together with `draft`; the provider sends them on its schedule.
   */
  sequence?: string[];
  /** Model and prompt version that wrote the drafts, and the code gate's verdict (sequence.ts). */
  drafting?: { model: string; promptVersion: string; verdict: "pass" | "held"; reasons: string[]; /** Email 3 variant drafted (v3); replies.ts maps a bare "2" by it. */ step3Variant?: Email3Variant };
  /** Last outreach:lint result for this exact draft (sha256). Approve/print/post need ok on the current draft. */
  lint?: { ok: boolean; at: string; draftSha: string; report: string };
  /** Set when there is no postal address: held, never auto-scheduled. */
  hold?: string;
  history: { at: string; from: QueueStatus | null; to: QueueStatus; by: string; note?: string }[];
  createdAt: string;
  updatedAt: string;
  postedAt?: string;
}

/**
 * Evidence for inferred consent (Spam Act 2003 Sch 2 cl 4(2); docs/growth/law-check.md).
 * The ONLY record that may hold an email address. It is typed in by a person
 * (never collected by software: Part 3), append-only, and never edited.
 */
export interface ContactEvidence {
  leadId: string;
  email: string;
  /**
   * cl 4(2)(a): "owner" = (v) self-employed or (ii) owner/director; "role" = (vii) the business's enquiries or
   * sales function; "sole" = the only address the business publishes on its own site (collector only).
   */
  basis: "owner" | "role" | "sole";
  /** The page on the installer's OWN site where the address is shown. */
  pageUrl: string;
  /** When the person saw it there (ISO). */
  seenAt: string;
  /** cl 4(2)(d): the person checked there is no "no unsolicited messages" statement near it. */
  noRefusalStatement: true;
  /** What the system's own check of the page found (address present, no refusal phrase). */
  pageCheck: { fetchedAt: string; addressShown: boolean; refusalPhrase: string | null };
  by: string;
  /** Set when the collector (pipeline/leadgen/collect.ts) found the address: the s16(5) evidence record. */
  auto?: {
    rule: string;
    snippet: string;
    pageSha256: string;
    pagesScanned: { url: string; fetchedAt: string; sha256: string }[];
    refusalScan: "none";
    collector: string;
  };
}

export type CallResult = "yes" | "not_now" | "no" | "wrong_number" | "do_not_contact";
export type Channel = "post" | "phone" | "email";

/** Append-only event log: outcomes, consent, suppression, funnel facts. */
export type LeadEvent =
  | { type: "call"; leadId: string; at: string; result: CallResult; note?: string; by: string }
  | { type: "consent"; leadId: string; at: string; channel: Channel; granted: boolean; words: string; by: string }
  | { type: "suppress"; leadId: string; at: string; reason: string; dueBy: string; by: string }
  | { type: "dnc_wash"; leadId: string; at: string; onRegister: boolean; by: string }
  | { type: "email_sent"; leadId: string; at: string; step: "email" | "followup1" | "followup2"; by: string }
  | { type: "qr_visit"; leadId: string; at: string }
  /** The outreach mailbox got a reply (or a bounce) for this lead: the sequence stops. No address is kept here. */
  | { type: "reply"; leadId: string; at: string; bounce: boolean; optOut: boolean; by: string; kind?: ReplyKind; needsCheck?: boolean; /** The reply reports the email as spam or abuse (replies.ts), counted against the 0.1% complaint target. */ complaint?: boolean }
  /** The owner answered a reply that needed one (reply SLA, replies.ts). */
  | { type: "answered"; leadId: string; at: string; by: string }
  /** One model call's outcome for an item (llmRoute.ts): model, prompt version and the gate or checker verdict. */
  | { type: "model"; leadId: string; at: string; task: string; promptVersion: string; model: string; verdict: "pass" | "fail" | "held"; note?: string; by: string }
  /** A sending-path incident. While one is open for a scope ("all", a mailbox or a step), sending for that scope pauses. leadId is "-" when not about one lead. */
  | { type: "incident"; leadId: string; at: string; scope: string; open: boolean; detail: string; by: string }
  /** Instantly's block and removal from every campaign succeeded for all of a suppressed lead's addresses (provider.ts). Until then it is retried every tick. */
  | { type: "provider_suppressed"; leadId: string; at: string; by: string }
  /** Written (and saved) just before an automatic send, so a crash can never lead to a second send. */
  | { type: "send_attempt"; leadId: string; at: string; key: string; by: string }
  /** The collector's result for this lead: accepted (evidence in the CRM) or why it was skipped. */
  | { type: "collect"; leadId: string; at: string; accepted: boolean; reason: string; by: string }
  | { type: "scorecard"; leadId: string; at: string }
  | { type: "booked"; leadId: string; at: string }
  | { type: "paid"; leadId: string; at: string }
  /** WS5 mini-check (minicheck.ts): counts of AI answers checked for a lead. No review counts (Maps terms 3.2.3). */
  | { type: "minicheck"; leadId: string; at: string; checkedAt: string; aiAnswersChecked?: number; aiAnswersNamingAnyInstaller?: number; by: string };
