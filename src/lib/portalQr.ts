/**
 * The QR code on the two-step setup page, drawn here as an SVG string.
 *
 * The code holds the client's authenticator secret, so it is never sent to an outside QR service. Only the pure
 * encoder of the `qrcode` package is imported (lib/core/qrcode): its main entry also loads the PNG renderer and
 * `fs`, which the Worker build should not carry.
 */
import { create } from "qrcode/lib/core/qrcode";

/** An SVG of `text` as a QR code: black squares on white, with the standard 4-module quiet zone. */
export function qrSvg(text: string, opts: { quiet?: number; title?: string } = {}): string {
  const quiet = opts.quiet ?? 4;
  const { modules } = create(text, { errorCorrectionLevel: "M" });
  const n = modules.size;
  const dim = n + quiet * 2;
  let path = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (modules.get(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    }
  }
  const title = (opts.title ?? "QR code").replace(/[&<>"]/g, "");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="${title}">` +
    `<rect width="${dim}" height="${dim}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`
  );
}
