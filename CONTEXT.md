# GrowVera: three parts, what changes what

| Part | Inputs | Output | Check |
|---|---|---|---|
| Site (`src/`) | routes, `src/lib/tiers.ts`, `src/lib/claims.ts` | the Next.js site and the Cloudflare Worker build | `npm run typecheck`, `npm run seo:check`, the CI site job, `npx next build` |
| Pipeline (`pipeline/`) | installer addresses the owner copies by hand (leadgen); a business name, suburb and trade (aeo) | queue items (leadgen, local); audits in `pipeline/output/audits/` (aeo) | `npm run leads:test`, `npm run aeo:smoke`, `npm run cell:test`; the owner approves every leadgen email |
| Bot team (`ops/`) | a charter or skill in `ops/` | a draft PR through `repo.propose` | CI, and `npm run outreach:lint` for any draft in `ops/drafts/` |

Stage contracts: `pipeline/leadgen/CONTEXT.md`, `pipeline/aeo/CONTEXT.md`, `ops/CONTEXT.md`.
