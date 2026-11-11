/** Bare domain or http(s) URL, or null when it is not a usable website. */
export function normalizeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300 || /[\s<>]/.test(trimmed)) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withProto);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname;
  if (!host.includes(".") || host.startsWith(".") || host.endsWith(".")) return null;
  url.hash = "";
  return url.toString();
}

/** Hostname used when a lead has a website but no business name, so result emails stay specific. */
export function websiteLabel(website: string): string {
  try {
    return new URL(website).hostname.replace(/^www\./i, "");
  } catch {
    return website.slice(0, 300);
  }
}
