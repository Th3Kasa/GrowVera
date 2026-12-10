// Test-only Node loader hook. With "type": "module", Node imports CommonJS
// packages as their raw module.exports, so `import Image from "next/image"`
// arrives as { default, getImageProps } instead of the component. Next and
// vinext builds unwrap this themselves; plain tsx runs of the SSR checks
// (seo:check renders real pages) need this shim. Usage:
//   tsx --import ./scripts/next-cjs-interop.mjs scripts/seo-check.ts
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const SHIMMED = /\\/node_modules\\/next\\/(image|font\\/local\\/index)\\.js$/;
export async function load(url, context, next) {
  if (!SHIMMED.test(url)) return next(url, context);
  const file = fileURLToPath(url);
  const mod = createRequire(file)(file);
  const names = Object.keys(mod).filter((k) => k !== "default" && k !== "__esModule" && /^[A-Za-z_$][\\w$]*$/.test(k));
  const source = [
    'import { createRequire } from "node:module";',
    "const m = createRequire(" + JSON.stringify(file) + ")(" + JSON.stringify(file) + ");",
    "export default (m && m.__esModule && 'default' in m) ? m.default : m;",
    ...names.map((n) => "export const " + n + " = m[" + JSON.stringify(n) + "];"),
  ].join("\\n");
  return { format: "module", source, shortCircuit: true };
}
`),
);
