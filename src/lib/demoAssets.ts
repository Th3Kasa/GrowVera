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
 * The Content-Security-Policy sent with every demo page (src/app/demo/[id]). The
 * browser itself refuses any load from another site, so a gap in the strip
 * below cannot leak a visitor's IP address. Images come from our own site
 * (the places-photo proxy, on www, the apex or the host serving the page,
 * including a preview host) or data: URIs. Inline styles and scripts are the
 * demo's own. Nothing may frame, post a form to or set a base for another site.
 */
export function demoCsp(extraOrigins: string[] = [], frameAncestors = "'none'"): string {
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
    `frame-ancestors ${frameAncestors}`,
    "object-src 'none'",
    "manifest-src 'none'",
    "worker-src 'none'",
  ].join("; ");
}

/**
 * Demo pages are shown inside a sandboxed iframe (src/app/demo/[id] is the shell,
 * src/app/demo/[id]/frame the page). A top-level page can always navigate itself
 * with script (location.href, onload, a click), so the demo never runs
 * top-level: the sandbox stops it navigating the visitor's tab, and the
 * shell's frame-src 'self' stops the frame navigating itself to another site.
 * tel: and mailto: links still work. Never add allow-same-origin: with
 * allow-scripts the frame could remove its own sandbox.
 */
export const DEMO_SANDBOX = "allow-scripts allow-top-navigation-to-custom-protocols";

/** CSP for the shell: no script, it may frame only our own origin, and nothing may frame it. */
export function demoShellCsp(): string {
  return [
    "default-src 'none'",
    "frame-src 'self'",
    "style-src 'unsafe-inline'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** CSP for the framed demo page: the demo CSP, framable only by our own shell. */
export function demoFrameCsp(extraOrigins: string[] = []): string {
  return demoCsp(extraOrigins, "'self'");
}

/** The shell page: one full-viewport sandboxed iframe. frameSrc must be a same-origin path. */
export function demoShellHtml(frameSrc: string): string {
  const src = frameSrc.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Website demo</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style></head><body><iframe sandbox="${DEMO_SANDBOX}" src="${src}" title="Website demo"></iframe></body></html>`;
}

/** The framed page is served only into an iframe; anything else (a direct open, or no header) goes to the shell. */
export function isFrameRequest(secFetchDest: string | null | undefined): boolean {
  return (secFetchDest ?? "").toLowerCase() === "iframe";
}
/** The inside of a tag, where quoted attribute values may contain ">" (quote-aware). */
const TAG_BODY = `(?:[^>"']|"[^"]*"|'[^']*')*`;
/** The same, stopping before the next attribute name (lazy), for "the tag has this attribute somewhere". */
const TAG_BODY_UNTIL = `(?:[^>"']|"[^"]*"|'[^']*')*?`;
/** Named references a URL could be spelled with; numeric ones are decoded generally. */
const NAMED_REFS: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", colon: ":", sol: "/", bsol: "\\", period: ".", comma: ",",
  semi: ";", quest: "?", num: "#", percnt: "%", equals: "=", lpar: "(", rpar: ")", commat: "@",
  Tab: "\t", NewLine: "\n", nbsp: "\u00a0",
};
/**
 * Decodes the character references the HTML tokenizer would decode in an
 * attribute value (numeric, plus the named ones a URL could use), so
 * "https&colon;&#47;&#47;host" is judged as the browser sees it.
 */
export function decodeAttrRefs(value: string): string {
  return value.replace(/&(?:#(\d+)|#[xX]([0-9a-fA-F]+)|([A-Za-z]+));?/g, (whole, dec?: string, hex?: string, name?: string) => {
    if (dec || hex) {
      const cp = dec ? parseInt(dec, 10) : parseInt(hex!, 16);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "\ufffd";
    }
    return name && Object.prototype.hasOwnProperty.call(NAMED_REFS, name) ? NAMED_REFS[name] : whole;
  });
}

export function stripThirdPartyAssets(html: string, ownHosts: string[] = OWN_HOSTS): string {
  const external = (raw: string): boolean => {
    // Browsers drop tabs and newlines inside URLs, after decoding references.
    const url = decodeAttrRefs(raw).replace(/[\t\n\r]/g, "").trim();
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
    const m = tag.match(new RegExp(`(?<=[\\s"'/])${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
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
  // Opening-tag end found quote-aware, so a ">" in a quoted attribute does not cut the tag short.
  const openTag = (tag: string): string => tag.match(new RegExp(`^<${TAG_BODY}>`))?.[0] ?? tag;
  out = out.replace(new RegExp(`<script\\b${TAG_BODY}>[\\s\\S]*?<\\/script\\s*>`, "gi"), (tag) => {
    const src = attr(openTag(tag), "src");
    return src !== undefined && external(src) ? "" : tag;
  });
  out = out.replace(new RegExp(`<(iframe|frame|object|embed)\\b${TAG_BODY}>(?:[\\s\\S]*?<\\/\\1\\s*>)?`, "gi"), (tag) => {
    const open = openTag(tag);
    const src = attr(open, "src") ?? attr(open, "data");
    return src !== undefined && external(src) ? "" : tag;
  });
  // Every <link> goes, whatever its rel or href: rel and href may be spelled with character
  // references ("&#112;reconnect"), CSP is not proven to stop connection hints, and the builder
  // inlines all CSS, so a demo needs none.
  out = out.replace(new RegExp(`<link\\b${TAG_BODY}>`, "gi"), "");
  // Attributes that load on any element.
  out = out.replace(new RegExp(`<[a-z][a-z0-9-]*\\b${TAG_BODY}>`, "gi"), (tag) => {
    // ping sends a request to its URL on every click; a demo needs none.
    let t = tag.replace(/(?<=[\s"'/])ping\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    t = t.replace(/(?<=[\s"'/])(src|poster|data|background|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (whole, _name: string, a?: string, b?: string, c?: string) =>
      external(a ?? b ?? c ?? "") ? "" : whole,
    );
    t = t.replace(/(?<=[\s"'/])(srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_whole, name: string, a?: string, b?: string) => {
      const kept = (a ?? b ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter((cand) => cand && !external(cand.split(/\s+/)[0]));
      return kept.length ? `${name}="${kept.join(", ")}"` : "";
    });
    // <image href> in SVG loads too.
    if (/^<image\b/i.test(t)) t = t.replace(/(?<=[\s"'/])href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (whole, a?: string, b?: string) => (external(a ?? b ?? "") ? "" : whole));
    return t;
  });
  // CSS: @import and url(…) wherever they appear (style blocks and style attributes).
  out = out.replace(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1\s*\)?[^;]*;?/gi, (rule, _q: string, url: string) => (external(url) ? "" : rule));
  out = out.replace(/url\(\s*(?:&quot;|["'])?\s*((?:(?!&quot;)[^"')])+?)\s*(?:&quot;|["'])?\s*\)/gi, (whole, url: string) => (external(url.replace(/&amp;/g, "&")) ? "url()" : whole));
  return out;
}
