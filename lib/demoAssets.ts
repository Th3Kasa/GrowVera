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
export const OWN_HOSTS = ["growvera.com.au", "www.growvera.com.au"];

/**
 * The Content-Security-Policy sent with every demo page (app/demo/[id]). The
 * browser itself refuses any load from another site, so a gap in the strip
 * below cannot leak a visitor's IP address. Images come from our own site
 * (the places-photo proxy, on www, the apex or the host serving the page,
 * including a preview host) or data: URIs. Inline styles and scripts are the
 * demo's own. Nothing may frame, post a form to or set a base for another site.
 */
export function demoCsp(extraOrigins: string[] = []): string {
  const own = ["'self'", ...OWN_HOSTS.map((h) => `https://${h}`), ...extraOrigins].join(" ");
  return [
    "default-src 'none'",
    `img-src ${own} data:`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "script-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    `media-src ${own} data:`,
    "form-action 'self'",
    "base-uri 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "manifest-src 'none'",
    "worker-src 'none'",
  ].join("; ");
}
/** The inside of a tag, where quoted attribute values may contain ">" (quote-aware). */
const TAG_BODY = `(?:[^>"']|"[^"]*"|'[^']*')*`;
/** The same, stopping before the next attribute name (lazy), for "the tag has this attribute somewhere". */
const TAG_BODY_UNTIL = `(?:[^>"']|"[^"]*"|'[^']*')*?`;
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
  // Navigation the CSP cannot stop: a <base> (redirects every relative URL) and a meta refresh.
  // Quote-aware: a ">" inside an earlier quoted attribute must not end the tag early.
  out = out.replace(new RegExp(`<base\\b${TAG_BODY}>`, "gi"), "");
  // Any http-equiv meta goes, whatever its value: the tokenizer decodes character references
  // ("re&#102;resh"), so matching the word "refresh" can never be complete. A demo needs none.
  out = out.replace(new RegExp(`<meta\\b${TAG_BODY_UNTIL}(?<=[\\s"'/])http-equiv(?=[\\s=/>])${TAG_BODY}>`, "gi"), "");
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
