import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read Next.js env files, so load .env.local when present.
// Variables already set in the environment (e.g. CI) take precedence.
try {
  process.loadEnvFile(".env.local");
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Only needed by `db:migrate`; `db:generate` works offline.
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
  verbose: true,
});
