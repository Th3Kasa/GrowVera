import { listRecords, isConfigured, TABLES, eq } from "@/lib/store";

/** The stored demo HTML, null when there is none, or "unavailable" when the CRM is not set up. */
export async function loadDemoHtml(id: string): Promise<string | null | "unavailable"> {
  if (!isConfigured()) return "unavailable";
  const recs = await listRecords<{ DemoHtml?: string }>(TABLES.leads(), {
    where: [eq("LeadId", id)],
    maxRecords: 1,
    fields: ["DemoHtml"],
  });
  return recs[0]?.fields?.DemoHtml || null;
}
