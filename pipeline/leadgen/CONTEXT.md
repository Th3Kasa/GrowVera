# pipeline/leadgen - installer acquisition

One job: turn one installer prospect into a drafted, unsent email in the owner's approval queue.

## Inputs
- Working (this run): one installer's own website, the address the owner copies by hand.
- Reference (every run): `pipeline/targets.json` and `ops/icp.md` (the same lists as `pipeline/leadgen/icp.ts`: change both in one PR).

## Process
discover, then site check, signals, score, queue, draft. No send happens in this stage.

## Outputs
- Queue items and the lead store, local only (`pipeline/.leadgen/`, gitignored).

## Check
`npm run leads:test` passes, and the owner approves each email from `/admin/queue`. `npm run outreach:lint` checks each draft.
