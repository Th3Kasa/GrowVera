# pipeline/cells - the cell runner

One job: capture answers to a fixed question set for one cell, and render the findings.

## Inputs
- Working (this run): the cell definition and its prospect data.
- Reference (every run): `pipeline/cells/questions/`, `pipeline/cells/README.md`.

## Process
run, then QA, then render.

## Outputs
- Raw answers and findings under `runs/` (gitignored: they carry business names and phone numbers).

## Check
`npm run cell:test` passes in CI.
