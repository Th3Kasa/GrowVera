-- Founding Offer delivery: FoundingClients and FoundingVisits (src/lib/schema.ts, src/lib/foundingStore.ts).
-- Same columns as migrations/0001_crm.sql emits. IF NOT EXISTS makes this a no-op on a fresh database
-- where 0001 already created them. Idempotent statements only (scripts/d1-migrate.ts).
-- Holds no names, emails, phones, street addresses or postcode: visits keep a booking reference, dates, suburb,
-- source tags, and salted hashes only for a client with RepeatHashing on (off by default; needs approved Privacy wording). Owner applies it: npm run d1:migrate.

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
  "extra" TEXT
);

CREATE INDEX IF NOT EXISTS "founding_clients_viewtoken" ON "FoundingClients" ("ViewToken");
CREATE INDEX IF NOT EXISTS "founding_visits_client_ref" ON "FoundingVisits" ("FoundingClientId", "BookingRef");
