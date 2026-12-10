/**
 * Removes anything that would load from another site when the demo is viewed
 * (web fonts, stylesheets, scripts, @import): each would send the visitor's IP
 * address to a third party the Privacy Policy does not name. Our own site
 * (photos come through /api/places-photo) is kept.
 */
export function stripThirdPartyAssets(html: string, ownHosts: string[] = ["growvera.com.au", "www.growvera.com.au"]): string {
  const external = (url: string) => {
    try {
      const u = new URL(url, "https://www.growvera.com.au/");
      return !ownHosts.includes(u.hostname.toLowerCase());
    } catch {
      return true;
    }
  };
  return html
    .replace(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi, (tag, href: string) => (/rel\s*=\s*["']?(?:stylesheet|preconnect|preload|dns-prefetch|icon)/i.test(tag) && external(href) ? "" : tag))
    .replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script\s*>/gi, (tag, src: string) => (external(src) ? "" : tag))
    .replace(/@import\s+(?:url\()?["']?(https?:[^"')\s;]+)["']?\)?[^;]*;/gi, (rule, url: string) => (external(url) ? "" : rule))
    .replace(/<img\b[^>]*\bsrc\s*=\s*["'](https?:[^"']+)["'][^>]*>/gi, (tag, src: string) => (external(src) ? "" : tag));
}
