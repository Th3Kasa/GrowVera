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

## Two Scorecard versions
- Outreach mini-check: public data only (site, Google profile, nearby businesses, a few AI answers). It needs no consent and the subject goes through `outreachSubject()` in `deliver.ts`, which strips anything the visitor gave.
- Requested Scorecard v2: adds the consented response test and the visitor's own numbers (`AuditSubject.requested`, built from `ScorecardAnswers` and the `ResponseTest*` fields), with every finding tagged DIY, in the Enquiry Fix (plan name and price from `src/lib/plans.ts`) or in a monthly plan. The AI check is one line under the findings on the mini tier; the full tier keeps its AI sections.

## Review queue
Basem reads every Scorecard before it is emailed.
`mini_requested` → audit → `mini_review` (report saved, founder alerted with the link, nothing sent) → Basem sets `mini_approved` → next sweep sends the stored report (no engine call) → `mini_sent`.
`nextMiniStep(status, hasStoredReport)` decides each lead's step. An approved lead with no stored report is noted once and skipped. A failed send goes to `mini_unsent` and is resent from storage.
The turnaround line in emails and on /audit is gated by `SCORECARD_TURNAROUND_CONFIRMED` in `src/lib/freeCheck.ts`.
