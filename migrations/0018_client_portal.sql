-- Client portal: logins, passkeys, sessions, rate-limit attempts and WebAuthn challenges (src/lib/schema.ts, src/lib/portalAuth.ts).
-- Additive only: five new tables and their indexes (CREATE ... IF NOT EXISTS), nothing altered or dropped.
-- Holds password hashes, an encrypted TOTP secret and hashed recovery codes: never a plain password, code or session token.
-- 0001 is regenerated from src/lib/schema.ts, so on a database built from it this file is a no-op.
-- Owner applies it: npm run d1:migrate. Not applied by this change.

-- Client portal: one login per client (src/lib/portalAuth.ts). Holds a password hash, an encrypted TOTP secret and hashed recovery codes; never a plain password or code. D1 only
CREATE TABLE IF NOT EXISTS "PortalUsers" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "ClientId" TEXT,
  "Username" TEXT,
  "PasswordHash" TEXT,
  "MustChange" REAL,
  "TempExpiresAt" TEXT,
  "TempUsedAt" TEXT,
  "TotpSecret" TEXT,
  "TotpEnabled" REAL,
  "TotpLastStep" REAL,
  "RecoveryHashes" TEXT,
  "Status" TEXT,
  "CreatedAt" TEXT,
  "LastLoginAt" TEXT,
  "UpdatedAt" TEXT,
  "extra" TEXT
);

-- Client portal: one row per registered passkey (WebAuthn public key and counter). D1 only
CREATE TABLE IF NOT EXISTS "PortalCredentials" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "UserId" TEXT,
  "CredentialId" TEXT,
  "PublicKey" TEXT,
  "Counter" REAL,
  "Transports" TEXT,
  "Label" TEXT,
  "CreatedAt" TEXT,
  "LastUsedAt" TEXT,
  "extra" TEXT
);

-- Client portal: sign-in sessions. Only a hash of the cookie token is stored. Stage says what the client must still do. D1 only
CREATE TABLE IF NOT EXISTS "PortalSessions" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "UserId" TEXT,
  "TokenHash" TEXT,
  "Stage" TEXT,
  "Method" TEXT,
  "ExpiresAt" TEXT,
  "CreatedAt" TEXT,
  "extra" TEXT
);

-- Client portal: failed sign-in and code attempts, counted per key inside a time window for rate limiting. Keys are hashed. D1 only
CREATE TABLE IF NOT EXISTS "PortalAttempts" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Key" TEXT,
  "At" TEXT,
  "extra" TEXT
);

-- Client portal: one-time WebAuthn challenges for passkey registration and sign-in (consumed on use). D1 only
CREATE TABLE IF NOT EXISTS "PortalChallenges" (
  "id" TEXT PRIMARY KEY,
  "createdTime" TEXT NOT NULL,
  "Ref" TEXT,
  "Kind" TEXT,
  "Challenge" TEXT,
  "ExpiresAt" TEXT,
  "extra" TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS "portal_users_username" ON "PortalUsers" ("Username");
CREATE UNIQUE INDEX IF NOT EXISTS "portal_users_client" ON "PortalUsers" ("ClientId");
CREATE INDEX IF NOT EXISTS "portal_credentials_cred" ON "PortalCredentials" ("CredentialId");
CREATE INDEX IF NOT EXISTS "portal_credentials_user" ON "PortalCredentials" ("UserId");
CREATE INDEX IF NOT EXISTS "portal_sessions_token" ON "PortalSessions" ("TokenHash");
CREATE INDEX IF NOT EXISTS "portal_attempts_key_at" ON "PortalAttempts" ("Key", "At");
CREATE INDEX IF NOT EXISTS "portal_challenges_ref_kind" ON "PortalChallenges" ("Ref", "Kind");
