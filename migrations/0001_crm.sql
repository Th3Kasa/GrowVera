-- Generated from lib/schema.ts by scripts/d1-schema.ts. Do not edit by hand:
-- change lib/schema.ts, run `npm run d1:schema`, and add a new numbered migration
-- (ALTER TABLE ... ADD COLUMN) for a live database.

-- the CRM: inbound free checks, paid audits and outbound prospects
CREATE TABLE IF NOT EXISTS "Leads" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "LeadId" TEXT,
  "Business" TEXT,
  "Name" TEXT,
  "Email" TEXT,
  "Phone" TEXT,
  "Website" TEXT,
  "Category" TEXT,
  "Region" TEXT,
  "Status" TEXT,
  "Source" TEXT,
  "Notes" TEXT,
  "UpdatedAt" TEXT,
  "LastEmailAt" TEXT,
  "ReportKey" TEXT,
  "ReportUrl" TEXT,
  "AuditData" TEXT,
  "AuditTier" TEXT,
  "AuditAt" TEXT,
  "AuditCostUsd" REAL,
  "AeoScore" REAL,
  "ShareOfAnswer" REAL,
  "BaselineShare" REAL,
  "CurrentShare" REAL,
  "PromptSet" TEXT,
  "LastMeasuredAt" TEXT,
  "AuditPaymentIntent" TEXT,
  "AuditPaid" REAL,
  "StripeCustomer" TEXT,
  "BookedAt" TEXT,
  "CallAt" TEXT,
  "Code" TEXT,
  "UtmSource" TEXT,
  "UtmMedium" TEXT,
  "UtmCampaign" TEXT,
  "UtmTerm" TEXT,
  "UtmContent" TEXT,
  "Referrer" TEXT,
  "LandingPath" TEXT,
  "FirstSeenAt" TEXT,
  "ConsentResult" INTEGER,
  "ConsentMarketing" INTEGER,
  "ConsentAt" TEXT,
  "ConsentText" TEXT,
  "TeamSize" TEXT,
  "JobValueBand" TEXT,
  "CapacityBand" TEXT,
  "FindsCustomersVia" TEXT,
  "Interest" TEXT,
  "FitScore" TEXT,
  "Address" TEXT,
  "Score" REAL,
  "Signal" TEXT,
  "Touches" REAL,
  "Rating" REAL,
  "ReviewsCount" REAL,
  "DemoUrl" TEXT,
  "DemoSlug" TEXT,
  "DemoHtml" TEXT,
  "Pitch" TEXT,
  "OfferUrl" TEXT,
  "Channel" TEXT,
  "Variant" TEXT,
  "SentAt" TEXT,
  "RepliedAt" TEXT,
  "extra" TEXT
);

-- log of every email to a client or prospect (also drives the send throttle)
CREATE TABLE IF NOT EXISTS "Messages" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "To" TEXT,
  "LeadId" TEXT,
  "Subject" TEXT,
  "Body" TEXT,
  "Kind" TEXT,
  "Sender" TEXT,
  "SentAt" TEXT,
  "extra" TEXT
);

-- audit trail of every agent API call (also the agent rate limit)
CREATE TABLE IF NOT EXISTS "AgentLog" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "At" TEXT,
  "Role" TEXT,
  "Tool" TEXT,
  "Args" TEXT,
  "Status" REAL,
  "Ok" INTEGER,
  "Result" TEXT,
  "extra" TEXT
);

-- runtime kill switches and counters
CREATE TABLE IF NOT EXISTS "Settings" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Key" TEXT,
  "Value" TEXT,
  "extra" TEXT
);

-- do-not-contact list, checked before every send
CREATE TABLE IF NOT EXISTS "Suppression" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Email" TEXT,
  "extra" TEXT
);

-- processed Stripe webhook event ids (replay protection); without it the webhook still records the payment and alerts the founder
CREATE TABLE IF NOT EXISTS "StripeEvents" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "EventId" TEXT,
  "Type" TEXT,
  "ObjectId" TEXT,
  "ReceivedAt" TEXT,
  "extra" TEXT
);

-- one row per outbound message; needed once outreach is switched on
CREATE TABLE IF NOT EXISTS "Outreach" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "LeadId" TEXT,
  "Business" TEXT,
  "Channel" TEXT,
  "Variant" TEXT,
  "Email" TEXT,
  "SentAt" TEXT,
  "extra" TEXT
);

-- per-variant rollups written by the weekly optimizer
CREATE TABLE IF NOT EXISTS "Experiments" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Key" TEXT,
  "Channel" TEXT,
  "Variant" TEXT,
  "Sent" REAL,
  "Replied" REAL,
  "Booked" REAL,
  "ReplyRate" REAL,
  "BookingRate" REAL,
  "Active" INTEGER,
  "UpdatedAt" TEXT,
  "extra" TEXT
);

-- Spam Act s16(5) evidence for each address the lead collector accepted (Sch 2 cl 4(2)), append-only, never edited or deleted. Without it the collector accepts nothing
CREATE TABLE IF NOT EXISTS "ContactEvidence" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "LeadId" TEXT,
  "Email" TEXT,
  "Basis" TEXT,
  "Rule" TEXT,
  "PageUrl" TEXT,
  "FetchedAt" TEXT,
  "Snippet" TEXT,
  "PageSha256" TEXT,
  "PagesScanned" TEXT,
  "RefusalScan" TEXT,
  "Collector" TEXT,
  "CreatedBy" TEXT,
  "extra" TEXT
);

CREATE INDEX IF NOT EXISTS "leads_leadid" ON "Leads" ("LeadId");
CREATE INDEX IF NOT EXISTS "leads_email" ON "Leads" (lower("Email"));
CREATE INDEX IF NOT EXISTS "leads_status" ON "Leads" ("Status");
CREATE INDEX IF NOT EXISTS "leads_payment_intent" ON "Leads" ("AuditPaymentIntent");
CREATE INDEX IF NOT EXISTS "suppression_email" ON "Suppression" (lower("Email"));
CREATE INDEX IF NOT EXISTS "messages_to_sent" ON "Messages" (lower("To"), "SentAt");
CREATE INDEX IF NOT EXISTS "messages_leadid" ON "Messages" ("LeadId");
CREATE INDEX IF NOT EXISTS "stripe_events_eventid" ON "StripeEvents" ("EventId");
CREATE INDEX IF NOT EXISTS "settings_key" ON "Settings" ("Key");
CREATE INDEX IF NOT EXISTS "agentlog_role_tool_at" ON "AgentLog" ("Role", "Tool", "At");
CREATE INDEX IF NOT EXISTS "contact_evidence_email" ON "ContactEvidence" (lower("Email"));
CREATE INDEX IF NOT EXISTS "contact_evidence_leadid" ON "ContactEvidence" ("LeadId");
