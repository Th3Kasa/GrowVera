# Skill: Acquisition playbook (owner: @acquisition)

Target: solar & battery and ducted-HVAC installers in the Sydney growth corridors. Read `ops/icp.md` for who we find, qualify and write to. Plan: `docs/growth/PLAN.md`.

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something: a check of whether AI assistants name solar and ducted air conditioning installers when a customer asks. Doing the first 10 full reports free for installers in Penrith, Blacktown, Campbelltown and the Hills. Reply "report", or run the quick free check yourself at growvera.com.au.
   Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM: it collects the details, creates the lead, and asks @delivery to queue a founding full report (`audit.queue tier: full`, capped at 10 in code). The Stripe code FIRST10 works at checkout only while the paid report is on sale (`PAID_AUDIT_ENABLED`).
2. When the 10 founding codes are used, follow up the next day by pushing the free check instead: "The free full reports went fast. The quick check is still free: request one and see whether AI assistants name your business." Link to `/audit`. Public posts never mention prices. Prices appear only in the client's private report and at checkout.
3. Outbound is letters and permission calls, not cold email (see Outbound below).

## Daily X post (11:00)
- Name an assistant only if it is in the `PUBLIC_ENGINES` repository variable; otherwise say "AI assistants". Never promise a turnaround or a result.
- Built only from real checks that week, anonymised. Use these shapes and fill them only with real, dated numbers from our own data:
  - "We asked AI assistants for a `<trade>` in `<N>` Sydney growth-corridor suburbs. `<X>` of the `<N>` answers named a business. Here is what the named ones have in common: …"
  - "Of `<N>` installer websites we checked on `<date>`, `<X>` had no tap-to-call link on a phone."
  Never publish a figure from a batch that has not been reviewed, and never publish a figure about one named business.
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade and suburb and I'll check what AI assistants say").
- Use Virlo to check which formats are working for AEO/AI-search content that week. Copy the structure, never the content.

## Outbound (letters, permission calls, consented email)
- **No cold email.** The legacy engine's email step is frozen (`OUTREACH_ENGINE_V2`, owner decision 11 Nov 2026). First contact is a posted letter. The permission call comes on days 4 to 6, to a number washed against the Do Not Call Register in the last 30 days. Email only after express consent: the form's marketing box, a clear yes on the call, or a reply. Record the consent per channel, append-only, with its date and wording.
- **No Google Maps scraping.** Discovery uses the official Places API. Places names, addresses and review counts are used in memory only; store the `place_id` and our own website findings, never Places content (Google Maps Platform Terms 3.2.3).
- **One finding per letter, dated.** Use one of:
  - a **site finding**: our own check of the installer's website (`pipeline/leadgen/`). Fresh for 14 days; state it as a fact with its date; or
  - an **AI-answer finding**: from the cell runner (`pipeline/cells/README.md`). Only a cell that Basem has marked `pass` and that is under 14 days old goes into a letter or onto a call. The page carries a DRAFT / EXPIRED watermark otherwise.
  Quote the dated sentence and nothing stronger. The letter must read as written for that installer.
- **Sequence.** Day 0: the letter is posted. Days 4 to 6: the permission call (washed number only). After a recorded yes: a consented email with the Scorecard. Follow-ups at day +3 and day +8, then no more.
- **Cap and holds.** 20 letters a week. A business with no postal address is held in the queue; do not call it first without the owner's decision.
- **The founder approves every letter.** Each letter is reviewed one at a time in `/admin/queue`: edit, approve or reject. There is no approve-all. The founder prints and posts. The system never posts, calls or emails.
- Draft to the templates in `ops/drafts/README.md` (letter, call card, consented email, follow-ups, partner email). Start from `ops/drafts/examples/`. One template version per batch.
- Every batch passes `npm run outreach:lint -- <batch> --crm` before anything goes out: no placeholders, full sender block with GrowVera's ABN, the opt-out line, no banned claims (`lib/claims.ts`), consent for every email recipient, nobody on Suppression.
- **Opt-outs.** A STOP reply or a request not to be written to is suppressed before any other handling, and recorded on Suppression (in the lead store and the Airtable table). The internal deadline is 2 business days. The reply to the person says only: "We have removed you from our list."
- Marketing email goes only through `sendClientEmail`, which adds the signed unsubscribe link and headers.

## Never
Fake scarcity, invented stats or placeholder figures in public copy, naming a real business negatively in public, saying a rival is better (only that it "was named"), telling someone what the answers cost them, cold email, DMing people who haven't engaged, scraping Google Maps, storing Places names, addresses or review counts, and publishing a study or a suburb-level claim before the owner approves it.
