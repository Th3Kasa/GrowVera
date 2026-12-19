/**
 * Single source of truth for the Airtable schema the app and pipeline need.
 * `npm run preflight` compares it with the live base (read-only metadata call),
 * and pipeline/research/SETUP.md describes the same tables for humans.
 *
 * Derived from what the code reads and writes:
 *   Leads        src/lib/clients.ts ClientFields, src/lib/attribution.ts, src/lib/consent.ts, src/lib/qualify.ts,
 *                pipeline/airtableCrm.ts (outbound rows), src/lib/leads.ts
 *   Messages     src/lib/clientMail.ts, src/lib/agentTools.ts
 *   AgentLog     src/lib/agentTools.ts
 *   StripeEvents src/lib/stripeEvents.ts
 *   Settings     src/lib/settings.ts
 *   Suppression  src/lib/clientMail.ts, pipeline/outreach.ts
 *   Outreach     pipeline/outreach.ts, pipeline/optimizer.ts
 *   Experiments  pipeline/optimizer.ts
 *   ContactEvidence pipeline/leadgen/evidence.ts (append-only)
 *   ProspectLeads, OutreachQueue, OutreachEvents  pipeline/leadgen/crmStore.ts (outreach on GitHub Actions)
 *   FoundingClients, FoundingVisits, FoundingLeads, FoundingStages  src/lib/foundingStore.ts (Founding Offer count, D1 only)
 *   Clients, Engagements, EngagementStages, ClientActivity  src/lib/clientCrm.ts (Client CRM and delivery tracker, D1 only)
 *
 * Airtable rejects a write that names a field that does not exist, so a missing
 * field fails the whole write, not just that column.
 */
import { AIRTABLE } from "./airtable";

/** Loose type buckets; each accepts every Airtable field type that can hold the value. */
export type ExpectedType = "text" | "longText" | "number" | "checkbox" | "dateTime" | "select";

export interface FieldSpec {
  name: string;
  type: ExpectedType;
  /** false = only the outbound lead engine, the Cal webhook or a legacy path uses it. */
  required: boolean;
  note?: string;
}

export interface TableSpec {
  /** Key in AIRTABLE.tables; the live name honours the AIRTABLE_*_TABLE overrides. */
  key: keyof typeof AIRTABLE.tables;
  defaultName: string;
  /** false = the app degrades gracefully without the table. */
  required: boolean;
  purpose: string;
  fields: FieldSpec[];
}

/** Airtable field types that can store each bucket (ISO strings may live in text). */
export const ACCEPTED_TYPES: Record<ExpectedType, string[]> = {
  text: ["singleLineText", "multilineText", "richText", "email", "url", "phoneNumber", "singleSelect"],
  longText: ["multilineText", "richText"],
  number: ["number", "currency", "percent", "rating", "duration"],
  checkbox: ["checkbox"],
  dateTime: ["dateTime", "date", "singleLineText"],
  select: ["singleSelect", "singleLineText", "multilineText"],
};

export function typeMatches(expected: ExpectedType, actual: string): boolean {
  return ACCEPTED_TYPES[expected].includes(actual);
}

const f = (name: string, type: ExpectedType = "text", required = true, note?: string): FieldSpec => ({ name, type, required, note });
const opt = (name: string, type: ExpectedType = "text", note?: string): FieldSpec => f(name, type, false, note);

/** The fields added by CC-3 (attribution and consent). Listed on their own so a base that predates them is easy to spot. */
export const CC3_LEAD_FIELDS: FieldSpec[] = [
  f("Code"),
  f("UtmSource"),
  f("UtmMedium"),
  f("UtmCampaign"),
  f("UtmTerm"),
  f("UtmContent"),
  f("Referrer"),
  f("LandingPath"),
  f("FirstSeenAt", "dateTime"),
  f("ConsentResult", "checkbox"),
  f("ConsentMarketing", "checkbox"),
  f("ConsentAt", "dateTime"),
  f("ConsentText"),
];

/**
 * Step-2 qualification answers and the FitScore from the free-check form
 * (src/lib/qualify.ts). Single selects, written with typecast, so new options are
 * created on first use. If they are missing, /api/lead still stores the lead
 * without them and says so in the founder alert.
 */
export const QUALIFY_LEAD_FIELDS: FieldSpec[] = [
  f("TeamSize", "select"),
  f("JobValueBand", "select"),
  f("CapacityBand", "select"),
  f("FindsCustomersVia", "select"),
  f("Interest", "select"),
  f("FitScore", "select"),
];

export const SCHEMA: TableSpec[] = [
  {
    key: "leads",
    defaultName: "Leads",
    required: true,
    purpose: "the CRM: inbound free checks, paid audits and outbound prospects",
    fields: [
      f("LeadId"),
      f("Business"),
      f("Name"),
      f("Email"),
      f("Phone"),
      f("Website"),
      f("Category"),
      f("Region"),
      f("Status", "select"),
      f("Source", "select"),
      f("Notes", "longText"),
      f("UpdatedAt", "dateTime"),
      f("LastEmailAt", "dateTime"),
      f("ReportKey"),
      f("ReportUrl"),
      f("AuditData", "longText"),
      f("AuditTier"),
      f("AuditAt", "dateTime"),
      f("AuditCostUsd", "number"),
      f("AeoScore", "number"),
      f("ShareOfAnswer", "number"),
      f("BaselineShare", "number"),
      f("CurrentShare", "number"),
      f("PromptSet", "longText"),
      f("LastMeasuredAt", "dateTime"),
      f("AuditPaymentIntent"),
      f("AuditPaid", "number"),
      f("StripeCustomer"),
      f("BookedAt", "dateTime"),
      f("CallAt", "dateTime"),
      ...CC3_LEAD_FIELDS,
      ...QUALIFY_LEAD_FIELDS,
      // Scorecard v2, written by src/app/api/lead/qualify/route.ts and src/app/api/lead/route.ts (src/lib/qualify.ts).
      opt("ScorecardAnswers", "longText"),
      opt("ScorecardName"),
      opt("ResponseTestConsent", "checkbox"),
      opt("ResponseTestConsentAt", "dateTime"),
      opt("ResponseTestConsentText"),
      opt("ResponseTestAt", "dateTime"),
      opt("ResponseTestMinutes", "number"),
      opt("Address", "text", "outbound lead engine"),
      opt("Score", "number", "outbound lead engine"),
      opt("Signal", "longText", "outbound lead engine"),
      opt("Touches", "number", "outbound lead engine"),
      opt("Rating", "number", "outbound lead engine"),
      opt("ReviewsCount", "number", "outbound lead engine"),
      opt("DemoUrl", "text", "outbound lead engine"),
      opt("DemoSlug", "text", "outbound lead engine"),
      opt("DemoHtml", "longText", "outbound lead engine"),
      opt("Pitch", "longText", "outbound lead engine"),
      opt("OfferUrl", "text", "outbound lead engine"),
      opt("Channel", "select", "outbound lead engine"),
      opt("Variant", "text", "outbound lead engine"),
      opt("SentAt", "dateTime", "outbound lead engine"),
      opt("RepliedAt", "dateTime", "outbound lead engine"),
    ],
  },
  {
    key: "messages",
    defaultName: "Messages",
    required: true,
    purpose: "log of every email to a client or prospect (also drives the send throttle)",
    fields: [f("To"), f("LeadId"), f("Subject"), f("Body", "longText"), f("Kind", "select"), f("Sender"), f("SentAt", "dateTime")],
  },
  {
    key: "agentLog",
    defaultName: "AgentLog",
    required: true,
    purpose: "audit trail of every agent API call (also the agent rate limit)",
    fields: [f("At", "dateTime"), f("Role"), f("Tool"), f("Args", "longText"), f("Status", "number"), f("Ok", "checkbox"), f("Result", "longText")],
  },
  {
    key: "settings",
    defaultName: "Settings",
    required: true,
    purpose: "runtime kill switches and counters",
    fields: [f("Key"), f("Value")],
  },
  {
    key: "suppression",
    defaultName: "Suppression",
    required: true,
    purpose: "do-not-contact list, checked before every send",
    fields: [f("Email")],
  },
  {
    key: "stripeEvents",
    defaultName: "StripeEvents",
    required: false,
    purpose: "processed Stripe webhook event ids (replay protection); without it the webhook still records the payment and alerts the founder",
    fields: [f("EventId"), f("Type"), f("ObjectId"), f("ReceivedAt", "dateTime")],
  },
  {
    key: "outreach",
    defaultName: "Outreach",
    required: false,
    purpose: "one row per outbound message; needed once outreach is switched on",
    fields: [f("LeadId"), f("Business"), f("Channel", "select"), f("Variant"), f("Email"), f("SentAt", "dateTime")],
  },
  {
    key: "experiments",
    defaultName: "Experiments",
    required: false,
    purpose: "per-variant rollups written by the weekly optimizer",
    fields: [
      f("Key"),
      f("Channel", "select"),
      f("Variant"),
      f("Sent", "number"),
      f("Replied", "number"),
      f("Booked", "number"),
      f("ReplyRate", "number"),
      f("BookingRate", "number"),
      f("Active", "checkbox"),
      f("UpdatedAt", "dateTime"),
    ],
  },
  {
    key: "contactEvidence",
    defaultName: "ContactEvidence",
    required: false,
    purpose: "Spam Act s16(5) evidence for each address the lead collector accepted (Sch 2 cl 4(2)), append-only, never edited or deleted. Without it the collector accepts nothing",
    fields: [
      f("LeadId"),
      f("Email"),
      f("Basis", "select", true, "role | owner | sole"),
      f("Rule"),
      f("PageUrl"),
      f("FetchedAt", "dateTime"),
      f("Snippet", "longText"),
      f("PageSha256"),
      f("PagesScanned", "longText", true, "JSON list of {url, fetchedAt, sha256}"),
      f("RefusalScan"),
      f("Collector"),
      f("CreatedBy"),
    ],
  },
  {
    key: "prospectLeads",
    defaultName: "ProspectLeads",
    required: false,
    purpose: "installer prospects found by the lead system (Places place id and own-site findings only, no email address), used when outreach runs on GitHub Actions",
    fields: [f("LeadId"), f("Data", "longText", true, "the lead as JSON (pipeline/leadgen/types.ts Lead)"), f("UpdatedAt", "dateTime")],
  },
  {
    key: "outreachQueue",
    defaultName: "OutreachQueue",
    required: false,
    purpose: "first emails and follow-ups with their review status, used when outreach runs on GitHub Actions",
    fields: [f("Key"), f("LeadId"), f("Status"), f("Data", "longText", true, "the queue item as JSON"), f("UpdatedAt", "dateTime")],
  },
  {
    key: "outreachEvents",
    defaultName: "OutreachEvents",
    required: false,
    purpose: "append-only outreach log (sends, replies, opt-outs, collector results; no email address), used when outreach runs on GitHub Actions",
    fields: [f("LeadId"), f("Type"), f("At", "dateTime"), f("Data", "longText", true, "the event as JSON")],
  },
  {
    key: "foundingClients",
    defaultName: "FoundingClients",
    required: false,
    purpose: "Founding Offer clients: scope, 60-day window, per-client webhook secret and read-only view token (no homeowner details)",
    fields: [
      f("ClientId", "text", false, "Leads LeadId, when the client is also a lead"),
      f("Business"),
      f("Trade", "text", true, "comma-separated trades in scope, e.g. solar,battery"),
      f("Areas", "longText", true, "JSON array of allowed suburbs and 4-digit postcodes"),
      f("StartDate", "dateTime", true, "when the first ad went live"),
      f("EndDate", "dateTime", true, "midnight Sydney time on day 60, plus paused days"),
      f("PausedDays", "number"),
      f("Status", "select", true, "setup | live | paused | won | ended"),
      f("Target", "number"),
      f("ViewToken", "text", true, "random; the client's read-only count page"),
      f("WebhookSecret", "text", true, "random, per client; verifies Cal.com X-Cal-Signature-256"),
      f("Salt", "text", true, "random; salts the repeat-detection hashes"),
      f("RepeatHashing", "checkbox", false, "off by default: when on, salted hashes of email, phone and address are stored for repeat detection (needs approved Privacy wording)"),
      f("Options", "longText", false, "JSON: requireAdSource, adSources, datasetId (Meta dataset for the CRM booked event)"),
      f("Notes", "longText", false),
      f("PageId", "text", false, "the client's Facebook Page id: maps a Meta leadgen webhook to this client"),
      f("BookingUrl", "text", false, "the client's Cal.com booking link (https); the instant reply adds ?lead=<leadgen_id>&utm_source=facebook&utm_medium=paid-social"),
      f("SenderName", "text", false, "the installer's brand: the display name on the instant reply"),
      f("ReplyTo", "text", false, "the installer's email: Reply-To on the instant reply (a business address, not a homeowner's)"),
    ],
  },
  {
    key: "foundingVisits",
    defaultName: "FoundingVisits",
    required: false,
    purpose: "Founding Offer booked quote visits: reference, dates, suburb and source tags only; salted hashes only for a client with RepeatHashing on; never postcode, names, emails, phones or addresses",
    fields: [
      f("FoundingClientId"),
      f("BookingRef"),
      f("BookedAt", "dateTime"),
      f("VisitAt", "dateTime"),
      f("Suburb"),
      f("Source"),
      f("PersonHash", "text", true, "salted SHA-256 of the normalised email"),
      f("PhoneHash", "text", false, "salted SHA-256 of the normalised phone"),
      f("PropertyHash", "text", true, "salted SHA-256 of the normalised address and postcode"),
      f("Status", "select", true, "counted | excluded | cancelled"),
      f("ExcludeReason", "select", false, "repeat | out_of_area | out_of_trade | fake | not_from_ads | homeowner_cancelled"),
      f("Note", "longText", false),
      f("CreatedAt", "dateTime"),
      f("LeadgenId", "text", false, "the Meta lead this booking came from (the booking link's ?lead=), only when it matched a FoundingLeads row"),
      f("ShowedAt", "dateTime", false, "when the homeowner turned up, set by founding.showed; empty = not recorded"),
    ],
  },
  {
    key: "foundingLeads",
    defaultName: "FoundingLeads",
    required: false,
    purpose: "Founding Offer Meta leads: leadgen id, page id and timestamps only; never a name, email, phone or address (the contact is fetched from Meta at send time and dropped)",
    fields: [
      f("FoundingClientId"),
      f("LeadgenId"),
      f("PageId"),
      f("ReceivedAt", "dateTime"),
      f("FirstReplyAt", "dateTime", false, "when the instant reply went out"),
      f("BookedAt", "dateTime", false, "when a booking carrying this lead id arrived"),
      f("Note", "longText", false),
    ],
  },
  {
    key: "foundingStages",
    defaultName: "FoundingStages",
    required: false,
    purpose: "Founding Offer trial stages F0 to F6 per client: due and done dates, hours, blocker, an evidence link and a note (internal delivery tracking; no homeowner data, no names, emails or phones)",
    fields: [
      f("FoundingClientId"),
      f("Stage", "select", true, "F0 | F1 | F2 | F3 | F4 | F5 | F6"),
      f("DueAt", "dateTime", false, "empty = no fixed due date"),
      f("DoneAt", "dateTime", false, "empty = not done"),
      f("Hours", "number", false, "hours spent on the stage"),
      f("Blocker", "longText", false, "what is in the way; never homeowner data"),
      f("EvidenceUrl", "text", false, "a link only (http or https), never personal data"),
      f("Note", "longText", false, "never homeowner data"),
      f("UpdatedBy", "text", false, "the agent role that last changed the row"),
      f("UpdatedAt", "dateTime"),
    ],
  },
  {
    key: "portalUsers",
    defaultName: "PortalUsers",
    required: false,
    purpose: "Client portal: one login per client (src/lib/portalAuth.ts). Holds a password hash, an encrypted TOTP secret and hashed recovery codes; never a plain password or code. D1 only",
    fields: [
      f("ClientId", "text", true, "the Clients row id"),
      f("Username", "text", true, "lower-case sign-in name (the client's business email)"),
      f("PasswordHash", "text", true, "pbkdf2$iterations$salt$hash, base64url; never the password"),
      f("MustChange", "number", false, "1 until the client replaces the temporary password"),
      f("TempExpiresAt", "dateTime", false, "the temporary password stops working at this time (72 hours after it is issued)"),
      f("TempUsedAt", "dateTime", false, "set at the first sign-in with the temporary password: it works once"),
      f("TotpSecret", "text", false, "AES-GCM encrypted authenticator secret (iv.ciphertext, base64url); empty until set up"),
      f("TotpEnabled", "number", false, "1 once the client has confirmed a code from the authenticator app"),
      f("TotpLastStep", "number", false, "last accepted 30-second step, so a code cannot be replayed"),
      f("RecoveryHashes", "longText", false, "JSON array of HMAC hashes of the unused recovery codes"),
      f("Status", "select", true, "active | disabled"),
      f("CreatedAt", "dateTime"),
      f("LastLoginAt", "dateTime", false),
      f("UpdatedAt", "dateTime"),
    ],
  },
  {
    key: "portalCredentials",
    defaultName: "PortalCredentials",
    required: false,
    purpose: "Client portal: one row per registered passkey (WebAuthn public key and counter). D1 only",
    fields: [
      f("UserId", "text", true, "the PortalUsers row id"),
      f("CredentialId", "text", true, "base64url credential id"),
      f("PublicKey", "longText", true, "base64url COSE public key"),
      f("Counter", "number", false),
      f("Transports", "text", false, "comma separated"),
      f("Label", "text", false),
      f("CreatedAt", "dateTime"),
      f("LastUsedAt", "dateTime", false),
    ],
  },
  {
    key: "portalSessions",
    defaultName: "PortalSessions",
    required: false,
    purpose: "Client portal: sign-in sessions. Only a hash of the cookie token is stored. Stage says what the client must still do. D1 only",
    fields: [
      f("UserId", "text", true, "the PortalUsers row id"),
      f("TokenHash", "text", true, "SHA-256 of the cookie token"),
      f("Stage", "select", true, "change-password | totp-setup | totp | passkey-offer | full"),
      f("Method", "text", false, "password | passkey"),
      f("ExpiresAt", "dateTime", true),
      f("CreatedAt", "dateTime"),
    ],
  },
  {
    key: "portalAttempts",
    defaultName: "PortalAttempts",
    required: false,
    purpose: "Client portal: failed sign-in and code attempts, counted per key inside a time window for rate limiting. Keys are hashed. D1 only",
    fields: [
      f("Key", "text", true, "login:<hash of username> | ip:<hash> | totp:<user id>"),
      f("At", "dateTime", true),
    ],
  },
  {
    key: "portalChallenges",
    defaultName: "PortalChallenges",
    required: false,
    purpose: "Client portal: one-time WebAuthn challenges for passkey registration and sign-in (consumed on use). D1 only",
    fields: [
      f("Ref", "text", true, "a user id (registration) or a random ref held in a cookie (sign-in)"),
      f("Kind", "select", true, "register | login"),
      f("Challenge", "text", true),
      f("ExpiresAt", "dateTime", true),
    ],
  },
  {
    key: "crmClients",
    defaultName: "Clients",
    required: false,
    purpose: "Client CRM: one row per installer business GrowVera sells to or delivers for (src/lib/clientCrm.ts). The installer's own business contact only; never homeowner details. D1 only",
    fields: [
      f("ClientId", "text", true, "short display code, e.g. C-7K2QX9; child tables point at this row's id, not at the code"),
      f("LeadId", "text", false, "Leads LeadId, when the client came from a prospect"),
      f("Business"),
      f("ABN", "text", false, "11 digits"),
      f("ContactName", "text", false, "the installer's own contact"),
      f("ContactEmail", "text", false, "the installer's business email"),
      f("ContactPhone", "text", false, "the installer's business phone"),
      f("Trade", "select", true, "solar | battery | hvac | other"),
      f("Areas", "longText", false, "service areas, free text"),
      f("Website", "text", false),
      f("Source", "text", false, "how the client was found, e.g. outbound email, referral"),
      f("Status", "select", true, "lead | call-booked | proposal | onboarding | active | delivered | retained | paused | churned | lost"),
      f("Owner", "text", false),
      f("NextAction", "text", false, "never homeowner data"),
      f("NextActionAt", "dateTime", false),
      f("MonthlyValue", "number", false, "AUD a month, summed for MRR while Status is active or retained"),
      f("LifetimeValue", "number", false, "AUD, set by hand"),
      f("Notes", "longText", false, "never homeowner data"),
      f("CreatedAt", "dateTime"),
      f("UpdatedAt", "dateTime"),
    ],
  },
  {
    key: "crmEngagements",
    defaultName: "Engagements",
    required: false,
    purpose: "Client CRM: one row per service a client bought (src/lib/delivery/services.ts). D1 only",
    fields: [
      f("ClientId", "text", true, "the Clients row id"),
      f("Service", "select", true, "sale | setup | ads | reply | local | web | booking | engine"),
      f("Billing", "select", true, "one-off | monthly"),
      f("Price", "number", false, "AUD"),
      f("StartDate", "dateTime", false),
      f("TargetDate", "dateTime", false),
      f("Status", "select", true, "not-started | in-progress | blocked | delivered | cancelled"),
      f("Notes", "longText", false, "never homeowner data"),
    ],
  },
  {
    key: "crmEngagementStages",
    defaultName: "EngagementStages",
    required: false,
    purpose: "Client CRM: delivery stages per engagement, same shape as FoundingStages (due and done dates, hours, blocker, evidence link, note; no homeowner data). D1 only",
    fields: [
      f("EngagementId", "text", true, "the Engagements row id"),
      f("Stage", "text", true, "a stage id from src/lib/delivery/services.ts, or M1-YYYY-MM for a monthly cycle"),
      f("DueAt", "dateTime", false, "empty = no fixed due date"),
      f("DoneAt", "dateTime", false, "empty = not done"),
      f("Hours", "number", false),
      f("Blocker", "longText", false, "never homeowner data"),
      f("EvidenceUrl", "text", false, "a link only (http or https)"),
      f("Note", "longText", false, "never homeowner data"),
      f("UpdatedBy", "text", false),
      f("UpdatedAt", "dateTime"),
    ],
  },
  {
    key: "crmClientActivity",
    defaultName: "ClientActivity",
    required: false,
    purpose: "Client CRM: append-only log of calls, emails, notes, payments, stage ticks and status changes. Never edited or deleted. D1 only",
    fields: [
      f("ClientId", "text", true, "the Clients row id"),
      f("EngagementId", "text", false),
      f("At", "dateTime"),
      f("Type", "select", true, "call | email | note | payment | stage | status"),
      f("Summary", "longText", true, "never homeowner data"),
      f("By", "text", false),
    ],
  },
  {
    key: "supportMessages",
    defaultName: "SupportMessages",
    required: false,
    purpose: "Client portal support chat: one channel per client (ClientId), one level of threads, text only (src/lib/support/chat.ts). Message bodies are never written to logs. D1 only",
    fields: [
      f("ClientId", "text", true, "the Clients row id, which is the channel; always taken from the signed-in portal session, never from a request"),
      f("ParentId", "text", false, "id of the thread's first message; empty = a top-level message"),
      f("Author", "select", true, "client | basem | assistant"),
      f("Kind", "select", true, "message | handoff (the assistant flagged it for Basem)"),
      f("Body", "longText", true, "plain text, up to 2000 characters; never logged"),
      f("At", "dateTime", true),
      f("ClientReadAt", "dateTime", false, "when the client saw it; empty = unread by the client"),
      f("AdminReadAt", "dateTime", false, "when Basem saw it; empty = unread by Basem"),
    ],
  },
];

/** Live table name for a spec (honours AIRTABLE_*_TABLE overrides). */
export function tableName(spec: TableSpec): string {
  return AIRTABLE.tables[spec.key]();
}
