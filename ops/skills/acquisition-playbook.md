# Skill: Acquisition playbook (owner: @acquisition)

Target: solar & battery and ducted-HVAC installers in the Sydney growth corridors. Read `ops/icp.md` for who we find, qualify and write to. Plan: `docs/growth/PLAN.md`.

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something: a check of whether AI assistants name solar and ducted air conditioning installers when a customer asks. Doing the first 10 full reports free for installers in Penrith, Blacktown, Campbelltown and the Hills. Reply "report", or run the quick free check yourself at growvera.com.au.
   Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM: it collects the details, creates the lead, and asks @delivery to queue a founding full report (`audit.queue tier: full`, capped at 10 in code). The Stripe code FIRST10 works at checkout only while the paid report is on sale (`PAID_AUDIT_ENABLED`).
2. When the 10 founding codes are used, follow up the next day by pushing the free check instead: "The free full reports went fast. The quick check is still free: request one and see whether AI assistants name your business." Link to `/audit`. Public posts never mention prices. Prices appear only in the client's private report and at checkout.
3. Outbound is one cold email per installer, under the owner decision of 10 Dec 2026 (see Outbound below).

## Daily X post (11:00)
- Name an assistant only if it is in the `PUBLIC_ENGINES` repository variable; otherwise say "AI assistants". Never promise a turnaround or a result.
- Built only from real checks that week, anonymised. Use these shapes and fill them only with real, dated numbers from our own data:
  - "We asked AI assistants for a `<trade>` in `<N>` Sydney growth-corridor suburbs. `<X>` of the `<N>` answers named a business. Here is what the named ones have in common: …"
  - "Of `<N>` installer websites we checked on `<date>`, `<X>` had no tap-to-call link on a phone."
  Never publish a figure from a batch that has not been reviewed, and never publish a figure about one named business.
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade and suburb and I'll check what AI assistants say").
- Use Virlo to check which formats are working for AEO/AI-search content that week. Copy the structure, never the content.

## Outbound (first cold email, follow-ups, optional letters and calls)
- **Decision, 10 Dec 2026 (owner).** First contact is one cold email, to a business address that the owner copies by hand from the installer's own website. It reverses the 11 Nov 2026 "no cold email" rule. The basis is inferred consent from conspicuous publication (Spam Act 2003, Sch 2 cl 4(2)). The legal reading is in `docs/growth/law-check.md`. The procedure is in `ops/icp.md`, Contact rules.
- **Decision, 10 Dec 2026 (owner, later).** The address may also be found automatically on the installer's own website by `npm run leads -- collect` (Spam Act s22(2): lawful only because every email it feeds has inferred consent under Sch 2 cl 4(2)), and sending may be automatic (`npm run leads -- outreach`, off by default). The collector's rules are in `docs/growth/law-check.md` rows 3–5 and 12.
- **No address collection by software, and no suggested addresses.** Never search for, scrape, guess or suggest an address. Only the owner records one, with its evidence (`npm run leads -- contact add`). Named staff members, directories, social media and bought lists are never used.
- **No Google Maps scraping.** Discovery uses the official Places API. Places names, addresses and review counts are used in memory only; store the `place_id` and our own website findings, never Places content (Google Maps Platform Terms 3.2.3).
- **One finding per first contact, dated.** Use one of:
  - a **site finding**: our own check of the installer's website (`pipeline/leadgen/`). Fresh for 14 days; state it as a fact with its date; or
  - an **AI-answer finding**: from the cell runner (`pipeline/cells/README.md`). Only a cell that Basem has marked `pass` and that is under 14 days old goes into an email or onto a call. The page carries a DRAFT / EXPIRED watermark otherwise.
  Quote the dated sentence and nothing stronger. The email must read as written for that installer, and it must say where the address came from and when it was seen. It must never claim the recipient asked for it.
- **Sequence.** Day 0: the owner approves and sends the email from the owner's own mailbox. Follow-ups at day +3 and day +8, then no more. Replies other than opt-outs go to the owner.
- **Optional channels.** A posted letter and a permission call (a number washed against the Do Not Call Register in the last 30 days) are not part of the main flow. Use them only when the owner asks for them.
- **Cap and holds.** At most 20 first contacts a week (letters posted and first emails sent in the last 7 days; enforced in code), one email and at most two follow-ups. A lead held for the owner (for example, no usable name or postal address on its own website) is not sent until the owner decides.
- **The owner approves every email.** Each one is reviewed one at a time in `/admin/queue`, or with `npm run leads -- queue approve KEY --confirmed`, after the owner opens the installer's site on a phone. There is no approve-all. The system never sends.
- Draft to the templates in `ops/drafts/README.md` (cold email, follow-ups, letter, call card, partner email). Start from `ops/drafts/examples/`. One template version per batch.
- Every batch passes `npm run outreach:lint -- <batch> --crm` before anything goes out: no placeholders, full sender block with GrowVera's ABN, the opt-out line, no banned claims (`src/lib/claims.ts`), a consent basis for every email recipient (inferred for `cold` drafts, per `ops/icp.md`), nobody on Suppression.
- **Opt-outs.** A STOP reply or a request not to be written to is suppressed before any other handling, and recorded on Suppression (in the lead store and the Airtable table). The internal deadline is 2 business days. The reply to the person says only: "We have removed you from our list."
- Marketing email goes only through `sendClientEmail`, which adds the signed unsubscribe link and headers.

## Never
Fake scarcity, invented stats or placeholder figures in public copy, naming a real business negatively in public, saying a rival is better (only that it "was named"), telling someone what the answers cost them, cold email outside the 10 Dec 2026 flow (an address not copied by hand or found by the collector on the installer's own website, a named staff member when a role address exists, a directory or social address, a bought list, or any address the owner has not evidenced), DMing people who haven't engaged, scraping Google Maps, storing Places names, addresses or review counts, and publishing a study or a suburb-level claim before the owner approves it.
