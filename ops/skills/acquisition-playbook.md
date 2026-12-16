# Skill: Acquisition playbook (owner: @acquisition)

Target: solar & battery and ducted-HVAC installers in the Sydney growth corridors. Read `ops/icp.md` for who we find, qualify and write to. Plan: `docs/growth/PLAN.md`.

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something for solar, battery and ducted-HVAC installers: replying to homeowner enquiries fast and turning them into booked quote visits. Talking to a few installers in Penrith, Blacktown, Campbelltown and the Hills. Reply "quote visits" if you want to compare notes, or ask for the free Scorecard at growvera.com.au.
   Offer wording, if used, is copied verbatim from `src/lib/offerSentences.ts`, naming the export: `OFFER_TRIAL_FRAGMENT` ("10 booked quote visits in 60 days, free until they're counted"). Write no other offer wording and no prices. Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM: it collects the details and creates the lead.
2. Follow-up post, same positioning: "We help solar, battery and HVAC installers reply to homeowner enquiries and book quote visits. Reply with your trade and suburb and I'll send the free Scorecard." Link to `/audit`. Public posts never mention prices or results. Any offer wording is copied verbatim from `src/lib/offerSentences.ts` (WS2-approved).
3. Outbound is one cold email per installer, under the owner decision of 10 Dec 2026 (see Outbound below).

## Daily X post (11:00)
- Never promise a turnaround or a result. Posts are about replying to enquiries fast and booking quote visits; no AI-answers posts.
- Built only from real checks that week, anonymised. Use these shapes and fill them only with real, dated numbers from our own data:
  - "Of `<N>` installer websites we checked on `<date>`, `<X>` had no tap-to-call link on a phone."
  Never publish a figure from a batch that has not been reviewed, and never publish a figure about one named business.
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade and suburb and I'll send the free Scorecard").
- Use Virlo to check which formats are working for installer and lead-generation content that week. Copy the structure, never the content.

## Outbound (three-email sequence through Instantly)
- **Decisions.** 10 Dec 2026 (owner): first contact is cold email under inferred consent from conspicuous publication (Spam Act 2003, Sch 2 cl 4(2)); the collector may find the address on the installer's own site and sending may be automatic. 12 Dec 2026 (launch plan, `plans/2027-launch/ws4-outbound.md`): sending moves to Instantly on 4 lookalike domains with 10 warmed Google inboxes; Basem approves the first 3 prospects, then approval is automatic behind `LEADGEN_AUTOSEND`. No letters and no cold calls. The procedure is in `ops/icp.md`, Contact rules; the legal reading in `docs/growth/law-check.md`.
- **Addresses come only from the installer's own website**, found by `npm run leads -- collect` with its evidence in the CRM, or copied by the owner with the same checks. Never search elsewhere for, guess, enrich or suggest an address. Named staff members (when a role address exists), directories, Maps, social media and bought lists are never used.
- **No Google Maps scraping.** Discovery uses the official Places API. Places names, addresses and review counts are used in memory only; store the `place_id` and our own website findings, never Places content (Google Maps Platform Terms 3.2.3). Never send Places content to an AI model.
- **One finding per email, dated, from stored check data.** A site finding (our own check of their website, `pipeline/leadgen/`). The code gate holds any draft whose dates, domains, numbers or amounts are not in stored data. Name a competitor only when true on the day with a stored screenshot; otherwise "the top-rated installer near you".
- **Sequence.** Three short plain-text emails over about 10 days (`ops/drafts/sequence-v3.md`, the current sequence): finding and free Scorecard offer, second finding or follow-up, numbered breakup. Lowercase 2-4 word subjects that match the body. No link but the unsubscribe link; the Scorecard goes out on reply. No open or click tracking. Offer wording comes from `src/lib/offerSentences.ts` (WS2-approved), imported by `pipeline/leadgen/sequence.ts`. No prices in cold email.
- **Caps.** 50 Tier B a week from 12 Jan 2027; 150 Tier B + 15-20 Tier A from 27 Jan; about 310 Tier B from March only if bounces stay under 2% and complaints under 0.1% (stop at 0.3%). Australia Day and public holidays are no-send days.
- **Test one variable at a time**, 100+ sends per variant (the ask: interest question, piece of the work, or numbered menu). If Tier B positive replies are under 1% after 300 sends, fix line one and the targeting before scaling.
- **Replies.** "3", "no", "stop", "unsubscribe" and anything unclear suppress the lead the same day, everywhere. Yes and not-now replies go to Basem at once. No turnaround time is promised or tracked for the Scorecard.
- Every draft passes `npm run outreach:lint`: no placeholders, the sender block with GrowVera's ABN, the reply-"no" opt-out and unsubscribe link, no banned claims (`src/lib/claims.ts`).
- Marketing email to people who opted in goes only through `sendClientEmail`, which adds the signed unsubscribe link and headers.
- **You never send, approve or flip the switch.** `LEADGEN_AUTOSEND`, the Instantly account and the outreach domains are Basem's.

## Never
Fake scarcity, invented stats or placeholder figures in public copy, naming a real business negatively in public, saying a rival is better (only that it "was named"), telling someone what the answers cost them, cold email outside the flow above (an address not found on the installer's own website with its evidence, a named staff member when a role address exists, a directory or social address, a bought list), cold calls of any kind, DMing people who haven't engaged, scraping Google Maps, storing Places names, addresses or review counts, and publishing a study or a suburb-level claim before the owner approves it.
