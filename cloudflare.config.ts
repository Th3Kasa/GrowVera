import { readFileSync } from "node:fs";
import { bindings, defineConfig, defineWorker } from "cf/config";

// DEPLOY_ENV decides indexing (src/lib/site.ts publicRobots). Prerendered pages read
// it at BUILD time and dynamic pages read it on the Worker, so both must agree:
// vite.config.ts defaults it to "preview" (noindex) unless the build is started
// with DEPLOY_ENV=production, and this binding takes the same value.
const deployEnv = process.env.DEPLOY_ENV === "production" ? "production" : "preview";
const isProduction = deployEnv === "production";

// Preview and production are separate Workers with separate D1 databases, so
// preview-only secrets (test Stripe keys, a throwaway ADMIN_PASSWORD, a preview
// UNSUBSCRIBE_SECRET) and test CRM rows can never reach the production Worker:
// Worker secrets survive deploys, so sharing one Worker would carry them over.
//   production → Worker `growvera`, D1 `growvera-crm` (CRM_BACKEND chosen by the owner, a Worker secret)
//   preview    → Worker `growvera-preview`, D1 `growvera-crm-preview`, CRM_BACKEND=d1
const WORKER_NAME = isProduction ? "growvera" : "growvera-preview";
const CRM_DB_ID = isProduction ? "aedd7e0a-a887-4469-83fa-bde6df64f90d" : "4b8d258f-3eee-4614-adbe-c33a51716c60";

// Local testing only: `vite preview` passes a Worker only the secrets its config
// declares. With VINEXT_LOCAL_SECRETS=1, each name in .dev.vars (gitignored) is
// declared so a local Worker build can be tested with fake values. Never set it
// for a deploy: real secrets live on the Worker, not in this file.
const localSecrets: Record<string, ReturnType<typeof bindings.secret>> = {};
if (process.env.VINEXT_LOCAL_SECRETS === "1") {
  for (const line of readFileSync(".dev.vars", "utf8").split("\n")) {
    const name = line.match(/^([A-Z][A-Z0-9_]*)=/)?.[1];
    if (name) localSecrets[name] = bindings.secret();
  }
}

export default defineConfig({
  accountId: "7a446db682372528e2d4254b27487223",
  worker: defineWorker({
    name: WORKER_NAME,
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-10",
    // Production is served only on www.growvera.com.au (a custom domain attached
    // in the dashboard; this config declares no domains, so a deploy leaves it
    // alone). No workers.dev copy and no version preview URLs: that would be a
    // second, indexable copy running with live keys. The preview keeps its
    // workers.dev URL, which is how it is tested.
    workersDev: !isProduction,
    previewUrls: !isProduction,
    // Workers Logs, so a failed save, email or dispatch shows its error (the
    // site logs no personal details; src/lib/notify.ts and src/app/api/lead). Declared
    // here because a deploy applies this config: a dashboard-only toggle would be
    // switched off by the next deploy. Query strings are redacted so report
    // keys (?k=) and link tokens never reach the logs.
    observability: {
      enabled: true,
      headSamplingRate: 1,
      redactQueryString: true,
      logs: { enabled: true, headSamplingRate: 1, invocationLogs: true },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DEPLOY_ENV: bindings.text(deployEnv),
      // CRM store when CRM_BACKEND=d1 (docs/hosting/d1-plan.md). In production it
      // stays unused while CRM_BACKEND is unset/airtable, the default until the
      // owner flips it. The preview always uses its own database.
      CRM_DB: bindings.d1({ id: CRM_DB_ID }),
      ...(isProduction ? {} : { CRM_BACKEND: bindings.text("d1") }),
      ...localSecrets,
      // App secrets (src/lib/envSpec.ts, place "site-runtime") are NOT declared here:
      // a declared bindings.secret() with no value fails the deploy. Set them on
      // the Worker as secrets (dashboard or `npx cf workers secrets update`);
      // secrets survive deploys. See docs/hosting/cloudflare-cutover.md.
    },
  }),
});
