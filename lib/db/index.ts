import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Db = NeonHttpDatabase<typeof schema>;

let cached: { url: string; db: Db } | null = null;

/**
 * Lazily create the Drizzle client (Neon HTTP driver) from DATABASE_URL.
 *
 * Returns null when DATABASE_URL is unset or blank, so importing this module
 * never throws and callers can fall back gracefully in dev. Throws when the
 * value is set but malformed; the error never echoes the value, because it
 * contains the database password.
 */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (cached?.url === url) return cached.db;

  assertPostgresUrl(url);
  let db: Db;
  try {
    db = drizzle({ client: neon(url), schema });
  } catch {
    // The driver's own errors can include the full connection string.
    throw new Error("Failed to initialise the database client from DATABASE_URL (value withheld).");
  }
  cached = { url, db };
  return db;
}

/**
 * Mirrors the Neon driver's connection-string checks so a malformed value is
 * rejected here, before the driver can raise an error that embeds it.
 */
function assertPostgresUrl(value: string): void {
  let valid = false;
  try {
    const { protocol } = new URL(value);
    const { username, hostname, pathname } = new URL(`http:${value.slice(protocol.length)}`);
    valid =
      (protocol === "postgres:" || protocol === "postgresql:") &&
      username !== "" &&
      hostname !== "" &&
      hostname !== "-" &&
      pathname !== "" &&
      pathname !== "/";
  } catch {
    valid = false;
  }
  if (!valid) {
    throw new Error(
      "DATABASE_URL is not a valid postgres:// connection string with user, host and database (value withheld).",
    );
  }
}
