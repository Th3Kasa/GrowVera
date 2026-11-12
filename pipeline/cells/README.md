# Cell runner (CC-5)

A **cell** is one trade in one suburb, for example "Plumber x Cronulla NSW". The
runner asks a fixed set of five customer questions of each answer engine **once**,
stores every raw answer, and turns the answers into a true, dated finding for each
business in the cell. That finding goes into a posted letter and a permission call.
It is never sent by email (owner decision, 11 Nov 2026).

## What you need for a run

| Need | Where it comes from |
| --- | --- |
| Engine keys and model ids | Per engine: `OPENAI_API_KEY` + `OPENAI_SEARCH_MODEL`, `XAI_API_KEY` + `XAI_SEARCH_MODEL`, `PERPLEXITY_API_KEY` + `PERPLEXITY_MODEL`, `GEMINI_API_KEY` + `GEMINI_MODEL` (see `pipeline/aeo/engines.ts`). Set them in your shell for a local run. |
| `PUBLIC_ENGINES` | Comma list of engines that have passed QA, e.g. `ChatGPT,Perplexity`. Set it in your shell too. Only these engines are run and named. |
| A question set | `pipeline/cells/questions/<trade>.v<N>.json` (see `questions/README.md`). The shipped `plumber.v1.json` is a **sample**; use the TM-2 set. |
| A prospect CSV | `business,website,phone,address,suburb,trade`. Publicly listed business details only. **No email column**: a CSV with one (or an email address in any cell) is rejected. |
| A QA pass | Michael marks the cell `pass` or `fail` (below). |

An engine is used only if it has both a key and a model id **and** is in
`PUBLIC_ENGINES`. `--engines` can narrow the list but cannot add to it; asking for an
engine with no key, or not in `PUBLIC_ENGINES`, is refused.

## Running a cell

1. Plan first. This sends nothing and prints the prospects with their codes, the
   engines, the questions, the number of calls and the estimated cost:

   ```
   npm run cell -- --trade plumber --suburb "Cronulla NSW" \
     --questions pipeline/cells/questions/plumber.v1.json \
     --prospects prospects.csv --dry-run
   ```

2. Run it (drop `--dry-run`). Options: `--engines ChatGPT,Perplexity`,
   `--max-calls N`, `--out runs/` (default `runs/`), `--force` (overwrite a run with
   the same id).

   Calls default to questions x engines (5 x 2 = 10 here). The run is refused if the
   estimated cost is over `CELL_MAX_COST_USD` (default 2). If an engine errors, the
   run **stops** after recording the error; if `--max-calls` is reached it stops too.
   Either way the cell is saved and marked **incomplete**: pages carry an
   "INCOMPLETE - DO NOT SEND" watermark and QA cannot pass it. Rerun it.

3. QA (Michael). Look at `runs/<cellId>/raw.json` against `findings.json`, then:

   ```
   npm run cell:qa -- runs/<cellId> --status pass --by Michael
   npm run cell:qa -- runs/<cellId> --status fail --by Michael --reason "Q3 answered for the wrong suburb"
   ```

   A cell with ambiguous name matches (below) only passes with `--accept-ambiguous`,
   which confirms they stay uncounted. QA re-renders the pages.

4. Print `runs/<cellId>/pages/<code>.html` (A4, one page per business) and put it in
   the letter.

`npm run cell:render -- runs/<cellId>` re-renders the pages (for example after the
claims list changes). A page also checks the date when it is opened and switches to
"EXPIRED - rerun" once the cell is 14 days old.

## Files in `runs/<cellId>/`

`runs/` is git-ignored: it holds business names and phone numbers. The id is
`<trade>-<suburb>-<date>-<shortHash>`.

- `raw.json`: every question x engine: time asked, engine label, model id as
  configured, the full raw answer text, citations, and the parse result (who the
  answer named). This is the evidence behind every finding. Real engine labels are
  kept here.
- `cell.json`: metadata: question set version, engines and models, run time, planned
  and completed calls, estimated cost, incomplete flag and reason, and
  `qa: { status: "pending"|"pass"|"fail", by, at, reason }`.
- `findings.json` / `findings.csv`: per business: code, named yes/no for each
  question x engine (with the match method), "named in X of N answers", and any
  ambiguous matches.
- `pages/<code>.html`: the printable finding for one business.

## How a business is matched to an answer

The existing AEO parser (`pipeline/aeo/analyze.ts`) lists the businesses an answer
names. A business counts as **named** only on a firm match: the same name after
normalising (case, punctuation, `&` and `and`, Pty Ltd), or the business's own website
domain appearing in the answer text. A looser match (for example "Sutherland Plumbing"
against "Sutherland Shire Plumbing") is **ambiguous**: it is flagged for QA and never
counted. A citation of the business's website is recorded but is not "named". Answers
that errored are excluded from N.

## What goes into a letter

The page covers letter items 1 to 4 and the check URL:

1. A dated headline: what was asked, of which assistants, on which date, for which
   suburb.
2. A table of the five questions and who each assistant named (up to three names).
3. One sentence: "Your business was named in X of N answers."
4. How it was run, and the caveat: answers change between runs; a snapshot, not a
   ranking.

The offer (`growvera.com.au/audit?c=CODE` or phone), the sender block and the opt-out
line (items 5 to 7) are added in the letter template (`ops/drafts/README.md`). There is
no QR code yet because the repo has no QR dependency; the URL is printed instead.

Never add a claim beyond the dated sentence: no loss or cause, no "guarantee", no
urgency, and never say another business is better, only that it "was named". The
runner passes every generated page and the CSV through `findBannedClaims`
(`lib/claims.ts`) and **fails the run** on any hit; raw evidence is kept but no pages
are written. Customer-facing pages name only engines in `PUBLIC_ENGINES`.

## The 14-day rule

A finding is used only if the cell is under 14 days old **and** has `qa.status =
pass`. Anything else is watermarked: "DRAFT - NOT QA'D", "QA FAILED - DO NOT SEND",
"INCOMPLETE - DO NOT SEND" or "EXPIRED - rerun". Rerun the cell rather than quoting
old answers. The date on the page is the run date.

## Cost

One call costs roughly what `costPerQuery` in `pipeline/aeo/engines.ts` says
(ChatGPT about $0.03, Perplexity about $0.01; override with `AEO_COST_*`). A normal
cell is 5 questions x 2 or 3 engines, so about $0.20 to $0.50, however many
businesses are in the cell. If an LLM key (OpenRouter or Anthropic) is set, the
existing parser uses a cheap model to read each answer; otherwise it uses its list
heuristic.

## Not included

`--store` (writing cells and findings to Airtable) is not built; files under `runs/`
are the record for now.

## Tests

`npm run cell:test` is offline (mock engines; any real network call throws) and runs in
CI.
