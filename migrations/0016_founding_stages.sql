-- Founding Offer trial stages F0 to F6 (src/lib/schema.ts, src/lib/foundingStages.ts). Additive only: a new table and its index.
-- Types follow scripts/d1-schema.ts: text, select and dateTime are TEXT, number is REAL.
-- Internal delivery tracking. Holds no names, emails, phones or addresses: a stage is an id, dates, hours, a blocker,
-- a link and a note, and the tools reject contact details. 0001 is regenerated from src/lib/schema.ts, so on a database
-- built from it this file is a no-op. Owner applies it: npm run d1:migrate.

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

CREATE INDEX IF NOT EXISTS "founding_stages_client_stage" ON "FoundingStages" ("FoundingClientId", "Stage");
