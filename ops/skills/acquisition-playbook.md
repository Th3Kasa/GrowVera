# Skill: Acquisition playbook (owner: @acquisition)

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something: a tool that checks whether AI assistants actually name local businesses when customers ask. Most tradies I've tested aren't named at all. Doing the first 10 full audits free. Reply "audit", or run the quick free check yourself at growvera.com.au.
   Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM: it collects the details, creates the lead, and asks @delivery to queue a founding full audit (`audit.queue tier: full`, capped at 10 in code). The Stripe code FIRST10 works at checkout only while the paid audit is on sale (`PAID_AUDIT_ENABLED`).
2. When the 10 founding codes are used, follow up the next day by pushing the free check instead: "The free full audits went fast. The quick check is still free: request one and see whether AI assistants name you." Link to `/audit`. Public posts never mention prices. Prices appear only in the client's private report and at checkout.
3. Outbound is letters and permission calls, not cold email (see Outbound below).

## Daily X post (11:00)
- Name an assistant only if it is in the `PUBLIC_ENGINES` repository variable; otherwise say "AI assistants". Never promise a turnaround or a result.
- Built only from real audit data that week, anonymised: "We asked 4 AI assistants for an emergency plumber in 12 Sutherland Shire suburbs. 3 businesses got 61% of all mentions. Here's what they have in common: …"
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade + suburb and I'll tell you who AI names").
- Use Virlo to check which formats are working for AEO/AI-search content that week. Copy the structure, never the content.

## Outbound (letters, permission calls, consented email)
- **No cold email.** The legacy engine's email step is frozen (`OUTREACH_ENGINE_V2`, owner decision 11 Nov 2026). First contact is a posted letter or a call to a number washed against the Do Not Call Register in the last 30 days. Email only after express consent: the form's marketing box, a clear yes on the call, or a reply. The founder records it on the Leads row (`ConsentMarketing`, `ConsentAt`, `ConsentText`).
- Choose targets by high-ticket trade × dense suburb, avoiding suburbs we contacted in the last 30 days. `leadengine.run` still finds prospects and runs their real mini-audits.
- Draft to the templates in `ops/drafts/README.md` (letter, consented email, follow-ups at day +3 and day +8 then no more, partner email, call card). Start from `ops/drafts/examples/`. One template version per batch; findings under 14 days old.
- **Findings come from the cell runner** (`pipeline/cells/README.md`): one trade × one suburb, five fixed questions asked once of each public engine, raw answers stored, a printable one-page finding per business with its `?c=CODE`. Only a cell Michael has marked `pass` and that is under 14 days old goes into a letter or onto a call; the page carries a DRAFT / EXPIRED watermark otherwise. Quote the page's dated sentence ("named in X of N answers") and nothing stronger.
- Every batch passes `npm run outreach:lint -- <batch> --crm` before anything goes out: no placeholders, full sender block with GrowVera's ABN, the opt-out line, no banned claims (`lib/claims.ts`), consent for every email recipient, nobody on Suppression.
- Marketing email goes only through `sendClientEmail`, which adds the signed unsubscribe link and headers. Someone who replies STOP or asks not to be written to goes on Suppression the same way: tell them "I'll remove you within 2 business days" and do it.

## Never
Fake scarcity, invented stats, naming a real business negatively in public, saying a rival is better (only that it "was named"), telling someone what the answers cost them, cold email, or DMing people who haven't engaged.
