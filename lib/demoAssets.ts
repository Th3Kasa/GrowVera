/**
 * Removes anything that would load from another site when a demo page is
 * viewed: each one would send the visitor's IP address to a third party the
 * Privacy Policy does not name. Covered:
 *   - <link> that loads (stylesheet, preconnect, preload, prefetch, dns-prefetch, icon, manifest, modulepreload);
 *   - <script src>, and <iframe>, <embed>, <object>, <frame> with an outside source;
 *   - src, poster, data and background attributes on any tag (img, video, audio, source, input, svg image…);
 *   - srcset (img and source): outside candidates dropped;
 *   - CSS url(…) anywhere (<style> blocks and style="…": backgrounds, @font-face src) and @import;
 *   - protocol-relative //host URLs.
 * Our own site is kept (photos come through /api/places-photo), and so are
 * data: URIs and relative paths, which load nothing from elsewhere.
 */
const OWN_HOSTS = ["growvera.com.au", "www.growvera.com.au"];
const LOADING_RELS = /\b(?:stylesheet|preconnect|preload|prefetch|dns-prefetch|icon|apple-touch-icon|manifest|modulepreload)\b/i;

export function stripThirdPartyAssets(html: string, ownHosts: string[] = OWN_HOSTS): string {
  const external = (raw: string): boolean => {
    const url = raw.trim().replace(/&amp;/g, "&");
    if (!url || /^(?:data|blob|about|#)/i.test(url)) return false;
    if (/^(?:tel|mailto|sms):/i.test(url)) return false;
    try {
      const u = new URL(url, "https://www.growvera.com.au/");
      return !ownHosts.includes(u.hostname.toLowerCase());
    } catch {
      return true;
    }
  };
  const attr = (tag: string, name: string): string | undefined => {
    const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
    return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
  };

  let out = html;
  // Whole elements that only load something.
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (tag) => {
    const src = attr(tag.slice(0, tag.indexOf(">") + 1), "src");
    return src !== undefined && external(src) ? "" : tag;
  });
  out = out.replace(/<(iframe|frame|object|embed)\b[^>]*>(?:[\s\S]*?<\/\1\s*>)?/gi, (tag) => {
    const open = tag.slice(0, tag.indexOf(">") + 1);
    const src = attr(open, "src") ?? attr(open, "data");
    return src !== undefined && external(src) ? "" : tag;
  });
  out = out.replace(/<link\b[^>]*>/gi, (tag) => {
    const href = attr(tag, "href");
    return href !== undefined && LOADING_RELS.test(attr(tag, "rel") ?? "") && external(href) ? "" : tag;
  });
  // Attributes that load on any element.
  out = out.replace(/<[a-z][a-z0-9-]*\b[^>]*>/gi, (tag) => {
    let t = tag.replace(/\s(src|poster|data|background|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (whole, _name: string, a?: string, b?: string, c?: string) =>
      external(a ?? b ?? c ?? "") ? "" : whole,
    );
    t = t.replace(/\s(srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_whole, name: string, a?: string, b?: string) => {
      const kept = (a ?? b ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter((cand) => cand && !external(cand.split(/\s+/)[0]));
      return kept.length ? ` ${name}="${kept.join(", ")}"` : "";
    });
    // <image href> in SVG loads too.
    if (/^<image\b/i.test(t)) t = t.replace(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (whole, a?: string, b?: string) => (external(a ?? b ?? "") ? "" : whole));
    return t;
  });
  // CSS: @import and url(…) wherever they appear (style blocks and style attributes).
  out = out.replace(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1\s*\)?[^;]*;?/gi, (rule, _q: string, url: string) => (external(url) ? "" : rule));
  out = out.replace(/url\(\s*(?:&quot;|["'])?\s*([^"')&]+?)\s*(?:&quot;|["'])?\s*\)/gi, (whole, url: string) => (external(url) ? "url()" : whole));
  return out;
}
