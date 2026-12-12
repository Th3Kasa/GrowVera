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

## Outbound (three-email sequence through Instantly)
- **Decisions.** 10 Dec 2026 (owner): first contact is cold email under inferred consent from conspicuous publication (Spam Act 2003, Sch 2 cl 4(2)); the collector may find the address on the installer's own site and sending may be automatic. 12 Dec 2026 (launch plan, `plans/2027-launch/ws4-outbound.md`): sending moves to Instantly on 4 lookalike domains with 10 warmed Google inboxes; Basem approves the first 3 prospects, then approval is automatic behind `LEADGEN_AUTOSEND`. No letters and no cold calls. The procedure is in `ops/icp.md`, Contact rules; the legal reading in `docs/growth/law-check.md`.
- **Addresses come only from the installer's own website**, found by `npm run leads -- collect` with its evidence in the CRM, or copied by the owner with the same checks. Never search elsewhere for, guess, enrich or suggest an address. Named staff members (when a role address exists), directories, Maps, social media and bought lists are never used.
- **No Google Maps scraping.** Discovery uses the official Places API. Places names, addresses and review counts are used in memory only; store the `place_id` and our own website findings, never Places content (Google Maps Platform Terms 3.2.3). Never send Places content to an AI model.
- **One finding per email, dated, from stored check data.** A site finding (our own check of their website, `pipeline/leadgen/`), or an AI-answer finding from the last 7 days (only an assistant `PUBLIC_ENGINES` lists). The code gate holds any draft whose dates, domains, numbers or amounts are not in stored data. Name a competitor only when true on the day with a stored screenshot; otherwise "the top-rated installer near you".
- **Sequence.** Three short plain-text emails over about 10 days (`ops/drafts/sequence-v2.md`): finding, second finding or follow-up, numbered breakup ("1" Scorecard, "2" not now, "3" stop). Lowercase 2-4 word subjects that match the body. No link but the unsubscribe link; the Scorecard or the Tier A walk-through goes out on reply. No open or click tracking.
- **Caps.** 50 Tier B a week from 12 Jan 2027; 150 Tier B + 15-20 Tier A from 27 Jan; about 310 Tier B from March only if bounces stay under 2% and complaints under 0.1% (stop at 0.3%). Australia Day and public holidays are no-send days.
- **Test one variable at a time**, 100+ sends per variant (the ask: interest question, piece of the work, or numbered menu). If Tier B positive replies are under 1% after 300 sends, fix line one and the targeting before scaling.
- **Replies.** "3", "no", "stop", "unsubscribe" and anything unclear suppress the lead the same day, everywhere. Yes and not-now replies go to Basem at once; target an answer within 4 business hours. The weekly summary tracks how long each requested Scorecard took (target: 2 business days).
- Every draft passes `npm run outreach:lint`: no placeholders, the sender block with GrowVera's ABN, the reply-"no" opt-out and unsubscribe link, no banned claims (`src/lib/claims.ts`).
- Marketing email to people who opted in goes only through `sendClientEmail`, which adds the signed unsubscribe link and headers.
- **You never send, approve or flip the switch.** `LEADGEN_AUTOSEND`, the Instantly account and the outreach domains are Basem's.

## Never
Fake scarcity, invented stats or placeholder figures in public copy, naming a real business negatively in public, saying a rival is better (only that it "was named"), telling someone what the answers cost them, cold email outside the flow above (an address not found on the installer's own website with its evidence, a named staff member when a role address exists, a directory or social address, a bought list), cold calls of any kind, DMing people who haven't engaged, scraping Google Maps, storing Places names, addresses or review counts, and publishing a study or a suburb-level claim before the owner approves it.
