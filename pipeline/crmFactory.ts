import { Crm } from "./crm";
import { AirtableCrm } from "./airtableCrm";
import { backend, isConfigured } from "../src/lib/store";
import type { LeadStore } from "./types";

/**
 * Pick the CRM backend. Airtable is the shared source of truth with the website
 * dashboard; it's used when CRM_BACKEND=airtable (or "auto" + Airtable keys are
 * present). CRM_BACKEND=d1 uses Cloudflare D1 through the same store. Otherwise the zero-infra JSON CRM runs — so the pipeline still works
 * fully offline. Both implement the same LeadStore surface.
 */
export function createCrm(): LeadStore {
  const chosen = (process.env.CRM_BACKEND || "auto").toLowerCase();
  // AirtableCrm talks to src/lib/store, so it serves D1 too when CRM_BACKEND=d1.
  if (backend() === "d1") {
    console.log("   CRM: Cloudflare D1 (shared with the site)");
    return new AirtableCrm();
  }
  const useAirtable = chosen === "airtable" || (chosen === "auto" && isConfigured());
  if (useAirtable) {
    console.log("   CRM: Airtable (shared with dashboard)");
    return new AirtableCrm();
  }
  console.log("   CRM: local JSON (.crm.json)");
  return new Crm();
}
