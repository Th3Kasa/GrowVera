-- ContactEvidence: the lead collector's s16(5) evidence (src/lib/schema.ts, key contactEvidence).
-- Same columns as migrations/0001_crm.sql emits. IF NOT EXISTS makes this a no-op on a fresh database
-- where 0001 already created it. Idempotent statements only (scripts/d1-migrate.ts).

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

CREATE INDEX IF NOT EXISTS "contact_evidence_email" ON "ContactEvidence" (lower("Email"));
CREATE INDEX IF NOT EXISTS "contact_evidence_leadid" ON "ContactEvidence" ("LeadId");
