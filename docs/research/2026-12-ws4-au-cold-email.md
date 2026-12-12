# WS4 cold email to Australian installers: copy, Spam Act, battery rebate dates

Checked: 12 Dec 2026

Research question 4 of WS4 has three parts:

- Cold email to Australian tradies and installers (solar, battery, HVAC): what gets replies and what gets marked as spam, and what r/coldemail, r/sales and YouTube or TikTok cold email creators said worked in the last 30 days.
- Australian Spam Act 2003 and ACMA enforcement news from the last 30 to 60 days.
- The Cheaper Home Batteries step-down dates in 2027. The brief assumes 1 Mar and 1 Apr 2027.

## Method

- **last30days run** (engine v4.10.0, window 12 Nov to 12 Dec 2026).
  - We wrote our own plan with four subqueries: general copy, installers and tradies, numbered breakup emails, and spam complaints from contractors.
  - Subreddits: r/coldemail, r/sales, r/Coldemailing, r/EmailOutreach, r/solar, r/HVAC, r/smallbusiness and r/AusSolar.
  - Other sources: YouTube, Hacker News and podcasts. TikTok and Instagram (ScrapeCreators) ran on the installer subquery only.
  - Result: 35 items (Reddit 21, HN 7, TikTok 4, Instagram 2, YouTube 1).
- **Coverage was partial:**
  - Reddit's own search returned HTTP 403, and the archive backend returned 429. Reddit came through ScrapeCreators backfill.
  - yt-dlp was bot-blocked, so YouTube creator coverage is one video.
  - Podcasts, News RSS and GitHub returned nothing.
- **Web:** ACMA and legislation.gov.au via search. ACMA and DCCEEW pages returned HTTP 403 to direct fetch, so their content is taken from search summaries and secondary reports. Also RenewEconomy, Master Electricians Australia, SolarQuotes and Whirlpool.
- **Plain statement: there is no community evidence in the window from Australian solar, battery or HVAC installers about receiving cold email.**
  - Nothing on r/solar, r/HVAC or r/AusSolar matched.
  - The Instagram and TikTok installer hits were off-topic: an HVAC customer-email skit, a solar new-build promo, and an Australian cold-call humour reel.
  - The nearest evidence is one thread about cold emailing US plumbing and HVAC firms.
  - Everything below on copy is general B2B cold email advice, mostly from people who sell cold email services.

## Findings: what gets replies (general B2B, Nov to Dec 2026)

### Short, specific, one question

- **One line with an interest question.** On a thread about a 2 to 3% reply rate with no clients, the top answer was: "ideally one liner like: Name - saw you do X, we do and offer Y, interested?" A follow-up comment says to ask for "a simple micro-commitment that takes 2 seconds to answer" instead of calendar time ([thread, 13 Nov](https://www.reddit.com/r/Coldemailing/comments/1xv3l19/at_wits_end_with_cold_emailing/)). The same thread called "I know your company..." openers "a wasted line" and flagged an all-caps follow-up as off-putting.
- **Ask for interest, not a meeting.** A sales creator on TikTok (21 Nov) says: "Ask for interest. A light question like 'worth a quick chat?' gets replies. A calendar ask in email one gets deleted" ([TikTok](https://www.tiktok.com/@erikfisherofficial/video/7710626500747218189)).
- **Short and human beats templated.** "if it sounds like a template, i'm probably not replying. i'd rather read 3 thoughtful lines than another ai-generated sales pitch." Another reply: "keep the subject short and tied to their work. Make the first line explain the reason you're reaching out" ([thread, 9 Dec](https://www.reddit.com/r/Coldemailing/comments/1ygkr3l/cold_emails_dead_or_bad_at_writing/)).
- **Recipients push back on AI-written email.** On HN (11 Dec), people describe getting LLM-written cold email after posting their work. One added "Do not send me LLM generated marketing email" to their profile ([HN discussion](https://news.ycombinator.com/item?id=50847866)). A YouTube commenter says openers like "I came across and noticed..." are now read as AI ([video](https://www.youtube.com/watch?v=b9GrjZSQzDs)).
- **Length and spam.** In one seed test, 100-word copy went to spam in Outlook and 30 to 40 word copy reached the inbox ([comment](https://reddit.com/r/Coldemailing/comments/1yidtzn/first_two_months_of_cold_emailing_results/19tyvqqk9w2f4/)). This is a single test.

### Follow-ups

- **Replies come from touches 2 and 3.** One sender of "2,800+ cold emails over the last two months" says "the majority of replies come from touches two and three, not the first email" ([comment, 22 Nov](https://reddit.com/r/EmailOutreach/comments/1y1tsb6/349_cold_emails_sent_only_2_negative_replies_what/19t00z0npfcv6/)). This supports a 3-email sequence.
- **Numbered breakup emails** (reply 1, 2 or 3): **no evidence found in the window**, for or against. Neither the engine nor web searches surfaced creator or Reddit discussion of the format this month.

### Lowercase "internal-looking" subjects

- **The only direct evidence is negative.** On a thread about 349 sends with 2 negative replies, the subject was "case study?". A commenter wrote: "You also flip it on them with this lowercase subject line and as soon as they read far enough to get the connection they're not happy with you" ([comment, 21 Nov](https://reddit.com/r/EmailOutreach/comments/1y1tsb6/349_cold_emails_sent_only_2_negative_replies_what/19szo392h5ext/)). Another said "the subject line is too generic".
- **What this suggests.** Lowercase is fine. A subject that pretends to be an internal or existing thread, then turns out to be a pitch, annoys people. Plain lowercase subjects tied to the recipient's work ("solar enquiries", "missed quote requests") are not the same trick. This is one comment, so the evidence is thin.

### Trades-adjacent: what went wrong

- **The thread.** "550 cold emails to med spas and trades, 2 replies, 0 calls" ([thread, 2 Dec](https://www.reddit.com/r/EmailOutreach/comments/1yaxfuw/550_cold_emails_to_med_spas_and_trades_2_replies/)) covered 40 US plumbing and HVAC firms plus clinics, selling missed-call text-back. It was sent Nov 4 to 27 from a personal Gmail.
- **Bounces and generic inboxes.** The bounce rate was about 7%, from generic info@ and admin@ inboxes. First fix: "Pause, verify the remaining addresses, and suppress hard bounces." Target under 2%.
- **Catch-all domains.** Small local businesses are "mostly catch-all". Advice: send to catch-alls only a few a day per mailbox and watch bounces.
- **The ask was too heavy.** The first email asked for a meeting ("worth a quick 10-minute look?") "before the reader knows what it saves them".
- **Local shops are pitched this offer constantly.** "missed call text-back is a feature, not really a standalone product anymore, and most local shops get pitched it constantly." This is directly relevant to GrowVera's "enquiry-leak" angle.
- **Reach the owner.** Find the owner through the state business registry: "50 emails to actual owners beats 500 to generic admin inboxes".
- **Split results by segment.** Mixing niches hides which segment replied.
- **Older Australian context (not in the window).** On Whirlpool, a CEC installer said installers get "continually email and SMS bombed" for install work. Consumers report unsolicited solar email under the Spam Act ([Whirlpool](https://forums.whirlpool.net.au/archive/1411164)). Installers' inboxes are crowded with pitches.

### Targeting and volume (creators)

- **Narrow segment, conservative infrastructure.** "The New Rules Of Cold Email 2027" ([Matt Lucero, YouTube, 12 Nov](https://www.youtube.com/watch?v=b9GrjZSQzDs)) argues for a narrow segment and conservative infrastructure: "one or two mailboxes sending lower amounts of emails per day" instead of 5 to 10 per domain at 30 to 50 a day. It also suggests phone calls to stand out "going into 2027".
- **Small lists reply more.** A TikTok creator ([pro.glitch, 14 Nov](https://www.tiktok.com/@pro.glitch/video/7708079295733763342)) cites Hunter data: lists of 21 to 50 got 6.2% replies against 2.4% for 500+. This is second-hand, and we did not verify it against Hunter.

## Findings: Spam Act 2003 and ACMA (last 30 to 60 days)

- **SpinTel, 4 Nov 2026.** SpinTel paid $653,400 for more than 32,000 marketing emails sent without consent, including to former customers. ACMA's position is that a prior business relationship does not automatically give consent. SpinTel also gave a 3-year court-enforceable undertaking ([ACMA](https://www.acma.gov.au/articles/2026-11/spintel-pays-653k-penalty-spamming-former-customers); taken from a search summary because the page was 403 to direct fetch).
- **No other spam penalties in the window.** None were found for mid-October to 12 December 2026.
- **Earlier 2026 cases:**
  - Lululemon, $702,900, March: 370,000+ emails with no unsubscribe ([ACMA](https://www.acma.gov.au/articles/2026-03/lululemon-penalised-702k-spam-breaches)).
  - Latitude Finance, $3.96m, April ([ACMA](https://www.acma.gov.au/articles/2026-04/latitude-finance-pays-396m-more-spam-breaches)).
  - TAB, $2.7m, July ([ACMA](https://www.acma.gov.au/articles/2026-07/tab-pays-27m-telemarketing-and-spam-breaches)).
  - ACMA says businesses have paid over $11m in spam penalties in 18 months.
  - The Jan to Mar 2026 report says ACMA "escalated our approach to businesses that failed to respond to our compliance alerts and early warnings" ([ACMA](https://www.acma.gov.au/publications/2026-08/report/action-scams-spam-and-telemarketing-january-march-2026)).
  - Every 2026 case is a large consumer brand. None involves B2B cold email to tradies.
- **The B2B cold email basis is unchanged.** It is inferred consent through conspicuous publication (Spam Act Schedule 2, clause 4). It needs all of these ([legislation.gov.au](https://www.legislation.gov.au/C2004A01214/2016-03-10/2016-03-10/text/original/epub/OEBPS/document_1/document_1.html), [ACMA](https://www.acma.gov.au/avoid-sending-spam)):
  - The address is conspicuously published.
  - The message relates to the recipient's role or business.
  - The publication carries no statement that the recipient does not want unsolicited messages.
  - "Consent ... may not be inferred from the mere fact that the relevant electronic address has been published".
- **Every message also needs:**
  - Accurate sender identification.
  - A functional unsubscribe, honoured within 5 business days.
- **Harvested lists are banned.** Using or supplying lists made with address-harvesting software is prohibited ([ACMA](https://www.acma.gov.au/avoid-sending-spam)).
- **Not checked.** We did not re-read the current consolidated text of the Act. The legislation link above is the 2016 compilation. The lawyer sign-off in ws3 should confirm.

## Findings: Cheaper Home Batteries 2027 dates

**The brief's 1 Mar and 1 Apr 2027 dates are confirmed, and there is a third date (1 Jan 2027).** The changes were announced in the 2026-27 MYEFO on Friday 11 Dec 2026, one day before this check.

| Date | Change | Source |
|---|---|---|
| **1 Jan 2027** | Already scheduled half-yearly step-down: STC factor 6.8 to 5.7 per usable kWh. MYEFO did not change it. | [Master Electricians, 11 Dec](https://www.masterelectricians.com.au/2026/12/11/budget-news-cheaper-home-batteries-program-remains-with-step-downs/), [365solar](https://365solar.com.au/the-6-8-to-5-7-moment-what-actually-changes-for-batteries-on-1-january-2027/) |
| **1 Mar 2027** | Discount for capacity from 14 to 28 kWh cut from 60% to 30% of the factor. | [RenewEconomy](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/), [Minister's release](https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries) |
| **1 Apr 2027** | Step-downs become **quarterly**, not six-monthly. The discount covers only the **first 25 kWh**, and batteries up to 100 kWh stay eligible. MEA gives the factor as 5.7 to 5.0, then 4.4 and 3.9 in later quarters. Its 14 kWh example: about $3,000 falling to $2,660. | RenewEconomy, Master Electricians |
| **1 Jan 2030** | Program wound up, earlier than previously scheduled. | RenewEconomy |

- **Discount timing.** The discount is set by the **installation date**, not the quote date ([DCCEEW via search](https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries)).
- **Regulations.** DCCEEW says the March and April changes are "subject to regulations being made".
- **Conflicting date.** One SolarQuotes guide gives 1 May 2027 for the first new cut. It conflicts with the government sources and is likely an error.
- **Not verified directly.** We did not read the full quarterly factor table from the Minister's release; the page was 403. The 5.0, 4.4 and 3.9 values come from MEA's summary.

## Implications for our engine

Our setup: about 20 per mailbox per day, 10 Google inboxes, Instantly, plain text, no tracking, one link at most, RFC 8058 header, business hours AEST.

1. **Copy shape (the evidence is general B2B, not installer-specific).**
   - 30 to 60 words, one specific observation about their business, and one interest question ("worth a look?" or "want me to send it?").
   - No meeting ask and no link in email 1. Use the one-link allowance in email 2 or 3 at most.
   - Avoid "I came across" or "I noticed" openers and anything that reads as AI-written.
2. **Lead with a free, specific finding, not a product.** Installers are pitched lead-gen and missed-call tools constantly, so name the leak found on their own site or reviews. One thread's best result came from offering something concrete ("i found a company that might buy from you. Want me to send it over?") ([thread](https://www.reddit.com/r/Coldemailing/comments/1yf3aiy/i_offered_people_a_lead_in_my_first_cold_email/)). For us, the equivalent is "want the 3 things I found?".
3. **Subjects: keep them lowercase, 2 to 4 words, and honest about the topic.** Never imply an existing thread (no "re:", no "quick question about our call", no "case study?"). Tie the subject to their business, for example "{suburb} battery quotes".
4. **Keep 3 emails over about 10 days.** Replies cluster in touches 2 and 3. The numbered breakup has no evidence either way. Test it against a plain "should I close this off?" if volume allows. Treat any reply of "3" (or "stop" or "unsubscribe") as an unsubscribe within 24 hours across every inbox.
5. **List quality.**
   - Small local businesses are mostly catch-all and generic-inbox, which leads to high bounces.
   - Prefer named owner or role addresses found on their own site or ABN register listings, and verify them.
   - Cap catch-all sends per mailbox per day.
   - Segment campaigns (solar, battery, HVAC; state) so reply rates are readable at small sizes.
6. **Spam Act.**
   - Only send to addresses conspicuously published by the business, for a message about their business, where the page does not say "no unsolicited email".
   - Record the URL where each address was found and the date. That record is our evidence of inferred consent.
   - Each email needs the sender's real name, GrowVera, an ABN or address, and a working opt-out.
   - Never use scraped or harvested lists. The repo's rule that the owner copies each address by hand fits this.
7. **Rebate dates as a timely hook.** "Battery discounts step down on 1 Jan, 1 Mar and 1 Apr 2027, so homeowners are comparing installers now" is a factual reason to write in Dec to Mar.
   - Copy must say the March and April changes are "announced, subject to regulations".
   - Copy must date the claim, to pass `src/lib/claims.ts`.
   - Do not quote dollar figures except as "about", with a source.
8. **Timing.** Schedule sends from 1 Jan 2027 rather than the Christmas shutdown. This is general practice, not found in the research. Expect demand-side urgency before 1 Mar and 1 Apr.

## What changed since the 13 Dec 2026 report

| Report assumption | Status |
|---|---|
| Bounce <2% | **Holds.** Community advice is explicit ("Target less than 2%"). Expect catch-all trouble with small businesses. |
| Complaints <0.1%, stop at 0.3% | **Holds.** No new AU-specific evidence. See the deliverability doc for measuring it at low volume. |
| 20 to 25 per mailbox per day | **Holds,** and the low end is favoured (15 to 20 in community reports, "lower amounts" per creator). |
| SPF, DKIM, DMARC | **Holds** (see the deliverability doc). |
| No tracking | **Holds.** |
| 3 emails over about 10 days | **Holds.** Replies cluster in touches 2 and 3. |
| Subjects 2 to 4 words, lowercase | **Holds, with a caveat.** Lowercase is fine, but fake-internal or bait subjects drew a negative reaction. Keep subjects honest about the topic. |
| Numbered breakup, "3" = unsubscribe | **Untested.** No evidence in the window for or against. Keep it, but also carry a plain opt-out line and the header. |
| Interest-question CTA | **Supported** by two independent sources (Reddit, TikTok). |
| Battery step-downs 1 Mar and 1 Apr 2027 | **Confirmed** (MYEFO, 11 Dec 2026), subject to regulations. **Add 1 Jan 2027** (6.8 to 5.7) and the program end on 1 Jan 2030. |
| (new) ACMA | SpinTel $653,400 (4 Nov 2026). "Prior relationship is not consent" is relevant if we re-email past enquirers or lapsed leads. |

## Open questions

- **No installer-side evidence.** We have no data on how Australian solar and HVAC owners treat cold email (reply or report). The first 200 to 300 sends are the experiment. Log replies by segment and by "angry or spam" sentiment.
- What share of installer addresses are catch-all or generic (info@, sales@)? Measure this on the hand-copied list before the first send.
- Does "3" or a numbered breakup do better than a plain "close the file?" breakup for this audience? There is no evidence, so A/B test it only once volume allows.
- Have the battery regulations for 1 Mar and 1 Apr been made? Re-check DCCEEW and the Clean Energy Regulator in January before any copy cites them.
- Can the lawyer (ws3) confirm that conspicuous-publication consent covers a "found on your website" observation email to a sole-trader installer whose published address may be personal (e.g. a gmail.com address on their site)?
- **Conflict with the repo's hard rules.** This brief describes Instantly sending. AGENTS.md says the system never collects addresses and never sends. The owner needs to decide.
