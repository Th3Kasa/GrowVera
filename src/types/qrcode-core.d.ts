// Types for the pure QR encoder inside the `qrcode` package (see src/lib/portalQr.ts). @types/qrcode types only the
// main entry, which exports the same `create`.
declare module "qrcode/lib/core/qrcode" {
  export { create } from "qrcode";
}
