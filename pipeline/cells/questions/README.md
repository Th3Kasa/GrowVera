# Question sets

One file per trade and version: `<trade>.v<N>.json`. A set is data, not code, so
Tim (TM-2) can author and version sets without touching the runner.

```json
{
  "trade": "plumber",
  "version": "v1",
  "status": "sample — replace with TM-2",
  "questions": ["…{suburb}…", "… x5"],
  "fullAudit": ["… x20 (optional)"]
}
```

- `trade`: must match the `--trade` the runner is given.
- `version`: required. A set without a version is refused. Change the version
  whenever a question changes; never edit a set that has already been used.
  The version is stored in `cell.json` so every finding names its set.
- `status`: free text. The shipped `plumber.v1.json` is a **sample** and must be
  replaced by the TM-2 set before a first real run.
- `questions`: exactly 5 strings.
- `fullAudit`: optional, exactly 20 strings (used by the full audit, not by the
  cell runner).

## Rules for a question

- Natural customer phrasing: the way a householder types or says it.
- Include the suburb: write `{suburb}`. The runner puts the suburb name in
  (state removed, so "Cronulla NSW" becomes "Cronulla"). A question without
  `{suburb}` is refused. It is the only placeholder.
- No brand names: no business names and no assistant names (ChatGPT, Grok,
  Perplexity, Gemini). The runner refuses assistant names.
- Not leading: do not suggest an answer, a quality bar the asker invented, or a
  rival ("Is X the best…?"). Ask the open question a customer would ask.
- No duplicates within a set.
