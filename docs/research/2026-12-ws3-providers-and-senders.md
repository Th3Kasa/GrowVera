# WS3 research: provider terms (Gemini, Instantly, InboxKit, Google Workspace) and mailbox-provider sender rules

Checked 12 Dec 2026 by the WS3 session. Method: last30days v4.10.0 (window 12 Nov to 12 Dec 2026), then the providers' own pages, read directly where they loaded. Not legal advice.

## Q5. Provider terms

### Google Gemini API (drafting worker, via freellmapi)

Read directly: [Gemini API Additional Terms](https://aistudio.google.com/docs/terms) ("Effective March 23, 2026"; ai.google.dev/gemini-api/terms redirects there) and [pricing](https://aistudio.google.com/docs/pricing).

- **Unpaid (free tier):** "Google uses the content you submit to the Services and any generated responses to provide, improve, and develop Google products"; "human reviewers may read, annotate, and process your API input and output"; "**Do not submit sensitive, confidential, or personal information to the Unpaid Services.**"
- **Paid:** "Google doesn't use your prompts ... or responses to improve our products"; prompts are logged "for a limited period of time, solely for detecting and preventing violations"; data "may be stored transiently or cached in any country in which Google or its agents maintain facilities."
- Pricing table: "Used to improve our products": Free **Yes**, Paid **No** for Gemini 3.8 Flash.
- 18+ and business use only; EEA/CH/UK get paid-tier data terms even on free (not Australia).

**Consequence (strategy, for Basem and WS4):** prospect data (business name, website, findings; for a sole trader, personal information) must never reach the free tier: Google's own terms forbid it and allow human review. **WS4's design (12 Dec) sends Gemini only the trade, the finding type and a template sentence**, and drafts and checks with Anthropic. The privacy policy says exactly that. If that design changes so Gemini sees business details, move freellmapi to a paid (billing-enabled) Gemini project first and update the policy.

### Instantly (cold-email sending)

Read directly: [Terms](https://instantly.ai/terms) ("Last Updated: November 26, 2026"; contracting entity Foo Monk, LLC) and [Sending Policy](https://instantly.ai/instantly-sending-policy) ("Last updated: October 13, 2026").

- "Subscriber is solely responsible for ensuring that all campaigns, email content, and recipient lists comply" (4.6(b)); the subscriber is the sole "sender" and "initiator" (4.3(b)).
- Sending Policy: a prominent opt-out in every campaign; "Once a recipient opts out, immediate action must be taken"; From/To/Reply-To must identify the sender's domain; "send emails from domains that are at least one month old"; complaints of sending "without their consent" are actioned.
- A DPA (instantly.ai/dpa, s6.6), Wyoming governing law (s13.7) and data location: from a summary of the unread part of the page, **not verified**. United States processing assumed.

**Consequence:** lookalike domains bought for warm-up should be at least a month old before Instantly sends from them (buy by mid-December for a 12 Jan start). Opt-outs captured in Instantly must also reach GrowVera's suppression list (WS4).

### InboxKit (Google inboxes on lookalike domains)

`inboxkit.com/terms` returned 404 and the homepage shows no terms, privacy or DPA link (12 Dec). Third-party reviews describe it as provisioning US-IP Google Workspace and Microsoft 365 mailboxes for cold email. **Its terms, reseller status and data handling are unknown.** Basem: get the terms and DPA at sign-up and keep a copy.

### Google Workspace Acceptable Use Policy (applies to the InboxKit inboxes)

Read directly: [AUP](https://workspace.google.com/terms/use_policy/) ("Last modified October 12, 2026"): users may not use the services "to generate, distribute, publish or facilitate unsolicited mass email, promotions, advertisements, or other solicitations ("spam")".

**Consequence (strategy, for Basem):** cold email from Google Workspace inboxes is permitted by Australian law only with inferred consent, but Google's own policy bans unsolicited mass email. Low-volume, evidenced, relevant B2B email is arguably not "mass" or "spam", yet the inboxes can be suspended at Google's discretion. This is account risk, not legal risk; keep volumes per inbox low and expect losses. Also noted: Zoho's policy bans automated marketing, which is why growvera.com.au mail never sends cold email (PLAN.md).

## Q6. Google, Yahoo, Microsoft sender rules since Nov 2026

| Finding | Source | Confidence |
|---|---|---|
| No new Gmail bulk-sender rule found for Nov or Dec 2026. The report's "1 Dec Google claim" is **not confirmed** by any source. Rules stand: SPF, DKIM, aligned DMARC (p=none minimum), one-click unsubscribe and spam rate under 0.3% for 5,000+/day to Gmail; enforcement by rejection since Nov 2025. | [Google sender guidelines (via vendor summaries)](https://redsift.com/guides/bulk-email-sender-requirements), [WP Mail SMTP](https://wpmailsmtp.com/gmail-bulk-sender-requirements/) | Medium (vendor blogs; Google's page not read) |
| Microsoft Outlook.com: high-volume sender rules (5,000+/day; SPF, DKIM, DMARC) in force since 5 May 2025; non-compliant mail rejected. Consumer mailboxes only. No 2026 change found. | [Microsoft Tech Community](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem/4399730) | High |
| Yahoo/AOL: same Feb 2024 rules; no 2026 change found. | [mailmark, YouTube, 21 Nov 2026](https://www.youtube.com/@mailmark) | Medium |
| From Jan 2027 Gmail drops "Send as" for third-party addresses and Gmailify. | [TikTok @christophe.raibaut, 11 Dec](https://www.tiktok.com/@christophe.raibaut) | Low (single social source) |

**Consequence:** GrowVera's volumes (50 to about 310 a week) are far below the 5,000/day bulk thresholds, but WS4's daily SPF/DKIM/DMARC check and one-click List-Unsubscribe already meet the bulk rules. If Basem reads Zoho mail through Gmail "Send as", check the January change.

## Changed since the 13 Dec 2026 report

- **Constrains the plan:** free-tier Gemini must not receive personal information (Google's own terms). WS4 already keeps it to trade + finding type + template; a paid project is needed if that ever changes.
- **New risk:** Google Workspace AUP bans unsolicited mass email; InboxKit's terms are not published.
- **Not confirmed:** the "1 Dec 2026 Google rule". Treat as unverified.
- **Added:** Instantly wants sending domains at least one month old.
