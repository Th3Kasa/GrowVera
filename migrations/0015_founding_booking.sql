-- Founding Offer booking layer (src/lib/schema.ts, src/lib/foundingStore.ts, src/app/api/founding-meta/route.ts).
-- Additive only: ALTER TABLE ... ADD COLUMN, one per column, applied once each (scripts/d1-migrate.ts), and a new table.
-- Types follow scripts/d1-schema.ts: text and dateTime are TEXT, checkbox is INTEGER, number is REAL.
-- 0001 is regenerated from src/lib/schema.ts; on a database built from it these ALTERs are skipped as duplicate columns.
-- Holds no names, emails, phones or addresses: a Meta lead is a leadgen id, a page id and timestamps. The contact is
-- fetched from Meta at send time, used in memory and dropped. Owner applies it: npm run d1:migrate.

-- the client's Facebook Page id: maps a Meta leadgen webhook to this client
ALTER TABLE "FoundingClients" ADD COLUMN "PageId" TEXT;
-- the client's Cal.com booking link (https)
ALTER TABLE "FoundingClients" ADD COLUMN "BookingUrl" TEXT;
-- the installer's brand: display name on the instant reply
ALTER TABLE "FoundingClients" ADD COLUMN "SenderName" TEXT;
-- the installer's email: Reply-To on the instant reply
ALTER TABLE "FoundingClients" ADD COLUMN "ReplyTo" TEXT;

-- the Meta lead a booking came from (the booking link's ?lead=), only when it matched a FoundingLeads row
ALTER TABLE "FoundingVisits" ADD COLUMN "LeadgenId" TEXT;
-- when the homeowner turned up, set by founding.showed; empty = not recorded
ALTER TABLE "FoundingVisits" ADD COLUMN "ShowedAt" TEXT;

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
