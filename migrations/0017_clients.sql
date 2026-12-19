-- Client CRM and per-service delivery tracker (src/lib/schema.ts, src/lib/clientCrm.ts, src/lib/delivery/services.ts).
-- Additive only: four new tables and their indexes (CREATE ... IF NOT EXISTS), nothing altered or dropped.
-- Types follow scripts/d1-schema.ts: text, select and dateTime are TEXT, number is REAL.
-- Holds the installer's own business details and delivery progress only: no homeowner names, emails, phones or addresses.
-- 0001 is regenerated from src/lib/schema.ts, so on a database built from it this file is a no-op.
-- (The brief suggested 0002_clients.sql; 0002 is already contact_evidence, so this is the next free number.)
-- Owner applies it: npm run d1:migrate. Not applied by this change.

-- Client CRM: one row per installer business GrowVera sells to or delivers for (src/lib/clientCrm.ts). The installer's own business contact only; never homeowner details. D1 only
CREATE TABLE IF NOT EXISTS "Clients" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "LeadId" TEXT,
  "Business" TEXT,
  "ABN" TEXT,
  "ContactName" TEXT,
  "ContactEmail" TEXT,
  "ContactPhone" TEXT,
  "Trade" TEXT,
  "Areas" TEXT,
  "Website" TEXT,
  "Source" TEXT,
  "Status" TEXT,
  "Owner" TEXT,
  "NextAction" TEXT,
  "NextActionAt" TEXT,
  "MonthlyValue" REAL,
  "LifetimeValue" REAL,
  "Notes" TEXT,
  "CreatedAt" TEXT,
  "UpdatedAt" TEXT,
  "extra" TEXT
);

-- Client CRM: one row per service a client bought (src/lib/delivery/services.ts). D1 only
CREATE TABLE IF NOT EXISTS "Engagements" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "Service" TEXT,
  "Billing" TEXT,
  "Price" REAL,
  "StartDate" TEXT,
  "TargetDate" TEXT,
  "Status" TEXT,
  "Notes" TEXT,
  "extra" TEXT
);

-- Client CRM: delivery stages per engagement, same shape as FoundingStages (due and done dates, hours, blocker, evidence link, note; no homeowner data). D1 only
CREATE TABLE IF NOT EXISTS "EngagementStages" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "EngagementId" TEXT,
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

-- Client CRM: append-only log of calls, emails, notes, payments, stage ticks and status changes. Never edited or deleted. D1 only
CREATE TABLE IF NOT EXISTS "ClientActivity" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "EngagementId" TEXT,
  "At" TEXT,
  "Type" TEXT,
  "Summary" TEXT,
  "By" TEXT,
  "extra" TEXT
);

CREATE INDEX IF NOT EXISTS "clients_status" ON "Clients" ("Status");
CREATE INDEX IF NOT EXISTS "engagements_client" ON "Engagements" ("ClientId");
CREATE INDEX IF NOT EXISTS "engagement_stages_engagement_stage" ON "EngagementStages" ("EngagementId", "Stage");
CREATE INDEX IF NOT EXISTS "client_activity_client_at" ON "ClientActivity" ("ClientId", "At");
