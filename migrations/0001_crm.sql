-- Generated from src/lib/schema.ts by scripts/d1-schema.ts. Do not edit by hand:
-- change src/lib/schema.ts, run `npm run d1:schema`, and add a new numbered migration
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
  "ScorecardAnswers" TEXT,
  "ScorecardName" TEXT,
  "ResponseTestConsent" INTEGER,
  "ResponseTestConsentAt" TEXT,
  "ResponseTestConsentText" TEXT,
  "ResponseTestAt" TEXT,
  "ResponseTestMinutes" REAL,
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

-- installer prospects found by the lead system (Places place id and own-site findings only, no email address), used when outreach runs on GitHub Actions
CREATE TABLE IF NOT EXISTS "ProspectLeads" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "LeadId" TEXT,
  "Data" TEXT,
  "UpdatedAt" TEXT,
  "extra" TEXT
);

-- first emails and follow-ups with their review status, used when outreach runs on GitHub Actions
CREATE TABLE IF NOT EXISTS "OutreachQueue" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Key" TEXT,
  "LeadId" TEXT,
  "Status" TEXT,
  "Data" TEXT,
  "UpdatedAt" TEXT,
  "extra" TEXT
);

-- append-only outreach log (sends, replies, opt-outs, collector results; no email address), used when outreach runs on GitHub Actions
CREATE TABLE IF NOT EXISTS "OutreachEvents" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "LeadId" TEXT,
  "Type" TEXT,
  "At" TEXT,
  "Data" TEXT,
  "extra" TEXT
);

-- Founding Offer clients: scope, 60-day window, per-client webhook secret and read-only view token (no homeowner details)
CREATE TABLE IF NOT EXISTS "FoundingClients" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "Business" TEXT,
  "Trade" TEXT,
  "Areas" TEXT,
  "StartDate" TEXT,
  "EndDate" TEXT,
  "PausedDays" REAL,
  "Status" TEXT,
  "Target" REAL,
  "ViewToken" TEXT,
  "WebhookSecret" TEXT,
  "Salt" TEXT,
  "RepeatHashing" INTEGER,
  "Options" TEXT,
  "Notes" TEXT,
  "PageId" TEXT,
  "BookingUrl" TEXT,
  "SenderName" TEXT,
  "ReplyTo" TEXT,
  "extra" TEXT
);

-- Founding Offer booked quote visits: reference, dates, suburb and source tags only; salted hashes only for a client with RepeatHashing on; never postcode, names, emails, phones or addresses
CREATE TABLE IF NOT EXISTS "FoundingVisits" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "FoundingClientId" TEXT,
  "BookingRef" TEXT,
  "BookedAt" TEXT,
  "VisitAt" TEXT,
  "Suburb" TEXT,
  "Source" TEXT,
  "PersonHash" TEXT,
  "PhoneHash" TEXT,
  "PropertyHash" TEXT,
  "Status" TEXT,
  "ExcludeReason" TEXT,
  "Note" TEXT,
  "CreatedAt" TEXT,
  "LeadgenId" TEXT,
  "ShowedAt" TEXT,
  "extra" TEXT
);

-- Founding Offer Meta leads: leadgen id, page id and timestamps only; never a name, email, phone or address (the contact is fetched from Meta at send time and dropped)
CREATE TABLE IF NOT EXISTS "FoundingLeads" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "FoundingClientId" TEXT,
  "LeadgenId" TEXT,
  "PageId" TEXT,
  "ReceivedAt" TEXT,
  "FirstReplyAt" TEXT,
  "BookedAt" TEXT,
  "Note" TEXT,
  "extra" TEXT
);

-- Founding Offer trial stages F0 to F6 per client: due and done dates, hours, blocker, an evidence link and a note (internal delivery tracking; no homeowner data, no names, emails or phones)
CREATE TABLE IF NOT EXISTS "FoundingStages" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "FoundingClientId" TEXT,
  "Stage" TEXT,
  "DueAt" TEXT,
  "DoneAt" TEXT,
  "Hours" REAL,
  "Blocker" TEXT,
  "EvidenceUrl" TEXT,
  "Note" TEXT,
  "UpdatedBy" TEXT,
  "UpdatedAt" TEXT,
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
CREATE INDEX IF NOT EXISTS "prospect_leads_leadid" ON "ProspectLeads" ("LeadId");
CREATE INDEX IF NOT EXISTS "outreach_queue_key" ON "OutreachQueue" ("Key");
CREATE INDEX IF NOT EXISTS "outreach_events_leadid" ON "OutreachEvents" ("LeadId");
CREATE INDEX IF NOT EXISTS "founding_clients_viewtoken" ON "FoundingClients" ("ViewToken");
CREATE INDEX IF NOT EXISTS "founding_visits_client_ref" ON "FoundingVisits" ("FoundingClientId", "BookingRef");
CREATE INDEX IF NOT EXISTS "founding_stages_client_stage" ON "FoundingStages" ("FoundingClientId", "Stage");
