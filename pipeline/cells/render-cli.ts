/** npm run cell:render -- runs/<cellId>: re-render pages (refreshes the expiry watermark). */
import { rerender } from "./qa";
import { ClaimsError } from "./render";

try {
  const dir = process.argv[2];
  if (!dir) throw new Error("give the cell folder, e.g. runs/<cellId>");
  rerender(dir);
  console.log(`Re-rendered pages in ${dir}.`);
} catch (err) {
  console.error(err instanceof ClaimsError ? err.message : `Error: ${(err as Error).message}`);
  process.exitCode = 1;
}
