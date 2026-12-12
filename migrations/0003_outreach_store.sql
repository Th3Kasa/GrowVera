-- Outreach on GitHub Actions: ProspectLeads, OutreachQueue, OutreachEvents (src/lib/schema.ts).
-- Same columns as migrations/0001_crm.sql emits. IF NOT EXISTS makes this a no-op on a fresh database
-- where 0001 already created them. Idempotent statements only (scripts/d1-migrate.ts).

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

CREATE INDEX IF NOT EXISTS "prospect_leads_leadid" ON "ProspectLeads" ("LeadId");
CREATE INDEX IF NOT EXISTS "outreach_queue_key" ON "OutreachQueue" ("Key");
CREATE INDEX IF NOT EXISTS "outreach_events_leadid" ON "OutreachEvents" ("LeadId");
