/**
 * Agent identities. Each bot gets its own bearer token (AGENT_TOKEN_<ROLE>),
 * so every call is attributable and each role can only use its own tools.
 * Tokens are compared in constant time. A role with no token configured
 * cannot authenticate at all.
 */
import { timingSafeEqual, createHash } from "node:crypto";

export const ROLES = ["ceo", "aeo_expert", "acquisition", "client_relations", "delivery", "website", "sop", "writing"] as const;
export type Role = (typeof ROLES)[number];

function digest(s: string): Buffer {
  return createHash("sha256").update(s).digest();
}

/** Resolve "Authorization: Bearer <token>" to a role, or null. */
export function roleFromRequest(authHeader: string | null): Role | null {
  const token = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!token) return null;
  const given = digest(token);
  for (const role of ROLES) {
    const expected = process.env[`AGENT_TOKEN_${role.toUpperCase()}`];
    if (expected && expected.length >= 24 && timingSafeEqual(given, digest(expected))) return role;
  }
  return null;
}
