/**
 * Builds the client portal guide PDF from its one editable source, ops/portal-guide/guide.md.
 *
 *   npm run portal:guide            writes public/guides/growvera-client-guide.pdf
 *   npm run portal:guide -- --html  also writes the HTML next to it (a preview, not committed)
 *   npm run portal:guide -- --module-only  rewrites src/lib/portalGuidePdf.ts from the committed PDF (no Chromium)
 *
 * The same PDF goes to every client (no names, passwords or prices), so it is a committed static asset. Rebuild it after
 * editing guide.md. Rendering uses Playwright's Chromium, as scripts/generate-onboarding-pdf.ts does.
 *
 * The invitation email attaches the PDF from src/lib/portalGuidePdf.ts, a generated module holding the same bytes as
 * base64. That way it is part of the code bundle in both the Next build and the Worker build, with no file read and no
 * fetch at runtime. Writing the PDF rewrites that module too; scripts/portal-test.ts fails if the two ever differ.
 */
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SITE, SITE_URL } from "../src/lib/site";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const GUIDE_SOURCE = path.join(ROOT, "ops", "portal-guide", "guide.md");
export const GUIDE_PDF = path.join(ROOT, "public", "guides", "growvera-client-guide.pdf");
/** The generated module the invitation reads the PDF from. */
export const GUIDE_MODULE = path.join(ROOT, "src", "lib", "portalGuidePdf.ts");
/** The public path the PDF is served from. */
export const GUIDE_URL_PATH = "/guides/growvera-client-guide.pdf";
const FALLBACK_CHROMIUM = "/opt/pw-browsers/chromium";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s: string): string => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

/** The fixed values the tokens in guide.md stand for. */
export function guideTokens(): Record<string, string> {
  return { LOGIN_URL: `${SITE_URL}/portal/login`, SUPPORT_EMAIL: SITE.email, SUPPORT_PHONE: SITE.phone };
}

/** guide.md as the body of the PDF: a small, strict subset of Markdown (see the comment at the top of guide.md). */
export function renderGuideBody(md: string, tokens: Record<string, string> = guideTokens()): string {
  const src = md.replace(/<!--[\s\S]*?-->/g, "").replace(/\{\{([A-Z_]+)\}\}/g, (t, k: string) => {
    if (!(k in tokens)) throw new Error(`guide.md: unknown token ${t}`);
    return tokens[k];
  });
  const out: string[] = [];
  let list: "ol" | "ul" | null = null;
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  let pageOpen = false;
  const openPage = () => {
    if (!pageOpen) out.push('<section class="page">');
    pageOpen = true;
  };
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (line === "---page---") {
      closeList();
      if (pageOpen) out.push("</section>");
      pageOpen = false;
      continue;
    }
    openPage();
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^# (.+)$/))) {
      closeList();
      out.push(`<p class="eyebrow">GrowVera</p><h1>${inline(m[1])}</h1>`);
    } else if ((m = line.match(/^## (.+)$/))) {
      closeList();
      out.push(`<h2>${inline(m[1])}</h2>`);
    } else if ((m = line.match(/^\d+\. (.+)$/))) {
      if (list !== "ol") {
        closeList();
        out.push("<ol>");
        list = "ol";
      }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = line.match(/^- (.+)$/))) {
      if (list !== "ul") {
        closeList();
        out.push("<ul>");
        list = "ul";
      }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = line.match(/^> (.+)$/))) {
      closeList();
      out.push(`<div class="callout">${inline(m[1])}</div>`);
    } else {
      closeList();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  closeList();
  if (pageOpen) out.push("</section>");
  return out.join("\n");
}

const CSS = `
@page { size: A4; margin: 15mm 18mm; }
:root { --ink:#111; --accent:#14532d; --muted:#555; --rule:#cfd8d2; --callout:#f2f7f3; }
* { box-sizing: border-box; }
body { margin:0; background:#fff; color:var(--ink); font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:11pt; line-height:1.45; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page { break-after: page; }
.page:last-child { break-after: auto; }
.eyebrow { margin:0 0 2mm; font-size:8.5pt; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--accent); }
h1 { margin:0 0 4mm; font-size:21pt; line-height:1.2; }
h2 { margin:7mm 0 2.5mm; font-size:13.5pt; color:var(--accent); break-after:avoid; }
p { margin:0 0 3mm; }
ol, ul { margin:0 0 3mm; padding-left:6mm; }
li { margin:0 0 1.6mm; }
.callout { margin:3mm 0 4mm; padding:3mm 4mm; background:var(--callout); border-left:3px solid var(--accent); border-radius:3px; }
strong { font-weight:700; }
`;

export function renderGuideHtml(md = readFileSync(GUIDE_SOURCE, "utf8")): string {
  return `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>GrowVera client portal guide</title><style>${CSS}</style></head><body>\n${renderGuideBody(md)}\n</body></html>`;
}

async function launch() {
  const { chromium } = await import("playwright");
  // Playwright's own Chromium first, then an installed Edge or Chrome, then the CI image path.
  const attempts: Parameters<typeof chromium.launch>[0][] = [undefined, { channel: "msedge" }, { channel: "chrome" }, { executablePath: FALLBACK_CHROMIUM }];
  let last: unknown;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      last = err;
    }
  }
  throw last;
}

/** The generated module's source for a PDF's bytes. */
export function guideModuleSource(pdf: Uint8Array): string {
  const sha = createHash("sha256").update(pdf).digest("hex");
  return [
    "// GENERATED by scripts/generate-portal-guide.ts from public/guides/growvera-client-guide.pdf. Do not edit by hand:",
    "// edit ops/portal-guide/guide.md and run npm run portal:guide (or -- --module-only after replacing the PDF).",
    "// The invitation email (src/lib/portalInvite.ts) attaches these bytes, so it never depends on the live site.",
    `export const GUIDE_PDF_BYTES = ${pdf.length};`,
    `export const GUIDE_PDF_SHA256 = "${sha}";`,
    `export const GUIDE_PDF_BASE64 =\n  "${Buffer.from(pdf).toString("base64")}";`,
    "",
  ].join("\n");
}

export function writeGuideModule(pdfPath = GUIDE_PDF, target = GUIDE_MODULE): string {
  writeFileSync(target, guideModuleSource(readFileSync(pdfPath)));
  return target;
}

export async function writeGuidePdf(target = GUIDE_PDF, withHtml = false): Promise<string> {
  const html = renderGuideHtml();
  mkdirSync(path.dirname(target), { recursive: true });
  if (withHtml) writeFileSync(path.join(ROOT, "ops", "portal-guide", "preview.html"), html);
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.emulateMedia({ media: "print" });
    await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
  } finally {
    await browser.close();
  }
  if (target === GUIDE_PDF) writeGuideModule(target);
  return target;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const run = process.argv.includes("--module-only") ? Promise.resolve(writeGuideModule()) : writeGuidePdf(GUIDE_PDF, process.argv.includes("--html")).then((p) => `${p} and ${GUIDE_MODULE}`);
  run
    .then((p) => console.log(`Wrote ${p}`))
    .catch((err: unknown) => {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
