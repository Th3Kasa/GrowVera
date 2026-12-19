-- Client portal support chat: one channel per client, one level of threads, text only (src/lib/schema.ts, src/lib/support/chat.ts).
-- Additive only: one new table and its index (CREATE ... IF NOT EXISTS), nothing altered or dropped.
-- Message bodies live here and are never written to logs.
-- 0001 is regenerated from src/lib/schema.ts, so on a database built from it this file is a no-op.
-- Owner applies it: npm run d1:migrate. Not applied by this change.

-- Client portal support chat: one channel per client (ClientId), one level of threads, text only (src/lib/support/chat.ts). Message bodies are never written to logs. D1 only
CREATE TABLE IF NOT EXISTS "SupportMessages" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "ParentId" TEXT,
  "Author" TEXT,
  "Kind" TEXT,
  "Body" TEXT,
  "At" TEXT,
  "ClientReadAt" TEXT,
  "AdminReadAt" TEXT,
  "extra" TEXT
);

CREATE INDEX IF NOT EXISTS "support_messages_client_at" ON "SupportMessages" ("ClientId", "At");
