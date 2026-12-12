# ops - the bot team's operating manual

One job: hold the charters, skills and drafts the bot team works from. Changes arrive as PRs.

## Inputs
- Working (this run): one charter (`agents/<role>.md`) or skill (`skills/*.md`) to change.
- Reference (every run): `ops/README.md` (routing table and permissions).

## Process
A bot changes one file the role may change, through `repo.propose`. The change goes up as a PR.

## Outputs
- A PR changing one file under `ops/`.

## Check
CI passes. `npm run outreach:lint` for any draft in `ops/drafts/`. Code also reads this folder (`ops/onboarding/template.html`, `ops/drafts/`, `ops/agents/`, `ops/skills/`), so it must keep its path.
