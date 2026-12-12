# pipeline/aeo - the audit engine

One job: turn one business (name, suburb, trade) into an audit report.

## Inputs
- Working (this run): business name, suburb, trade.
- Reference (every run): `pipeline/aeo/prompts.ts`, `pipeline/README.md`.

## Process
prompts, then engines, analysis, score, fixes, report, delivery.

## Outputs
- `pipeline/output/audits/` (uploaded as a CI artifact; gitignored).

## Check
`npm run aeo:smoke` passes in CI. Results from `--simulate` are never sent: `AEO_ALLOW_SIMULATED` must be set to allow it.
