import { listRecords, isConfigured, TABLES, eq } from "@/lib/store";

/** Our own origins for the photo proxy: the configured site URL (a preview host included). */
export function siteOrigins(): string[] {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.growvera.com.au");
    return u.protocol === "https:" ? [u.origin] : [];
  } catch {
    return [];
  }
}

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
