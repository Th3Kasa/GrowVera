# WS4 deliverability: sender rules, Spamhaus, Postmaster Tools v2, one-click unsubscribe

Checked: 12 Dec 2026

Research question 2 of WS4: what has changed in cold email deliverability since November 2026. It covers Google, Yahoo and Microsoft (Outlook.com) sender rules, Spamhaus HELO and FCrDNS enforcement, Google Postmaster Tools v2 (the Compliance status dashboard), one-click unsubscribe (RFC 8058) and the 0.1% and 0.3% complaint thresholds.

## Method

- **last30days run** (engine v4.10.0, window 12 Nov to 12 Dec 2026). We wrote our own plan with four subqueries: general, Outlook.com, Spamhaus and Postmaster. Targeted subreddits were r/coldemail, r/Emailmarketing, r/sales, r/sysadmin, r/gsuite and r/msp. The engine also found r/Coldemailing, r/EmailOutreach and r/Outlook. Other sources were YouTube, Hacker News, GitHub, News RSS, Techmeme and Polymarket. TikTok and Instagram were left out to save ScrapeCreators credits.
- **Result:** 39 items (Reddit 14, HN 17, YouTube 4, GitHub 4). Coverage was partial:
  - Reddit's own search returned HTTP 403, and the archive backend returned 429.
  - Reddit results came through ScrapeCreators backfill.
  - yt-dlp was bot-blocked, so YouTube also came through ScrapeCreators.
  - News RSS and Techmeme returned nothing.
  - Most Reddit threads on topic had 1 to 7 upvotes. **The community evidence is thin.** Treat it as single reports, not consensus.
- **Web and primary sources:**
  - Google: the Workspace sender guidelines, the Postmaster Tools dashboards page and the v1 deprecation page.
  - Yahoo Sender Hub, Spamhaus sender guidelines, the Microsoft Tech Community post, and RFC 8058.
  - dmarcian's write-up of the November Outlook.com incident.
  - Vendor blogs as secondary sources. These are flagged where they are the only source.

## Findings

### Google (Gmail)

- **No new Google rule in the window.** Google's sender guidelines ([support.google.com/a/answer/81126](https://support.google.com/a/answer/81126)) give no 2025 or 2026 dates. The binding dates are still 1 Feb 2024.
- **Rules for all senders:** SPF or DKIM, valid forward and reverse DNS (PTR), TLS, RFC 5322 formatting, and a spam rate kept "below 0.3%".
- **Extra rules for 5,000+ messages a day to personal Gmail accounts:** both SPF and DKIM, DMARC, alignment, and one-click unsubscribe for "marketing messages and subscribed messages".
- **Spam rate target:** the same page says to keep spam rates "below 0.10% and avoid ever reaching a spam rate of 0.30% or higher".
- **"Rejects non-compliant mail since November 2025" is a vendor claim.** Many vendor blogs say this. Google's own pages do not state it. A MillionVerifier video in the window says the providers "reject the mail that fails instead of quietly filing it as spam" since late 2025 ([YouTube](https://www.youtube.com/watch?v=RSpd1--1NU0)). Treat it as likely, not confirmed.
- **Single report of one-click enforcement on mid-volume senders.** One commenter on r/emailmarketingnow (7 Dec 2026) reports "a big jump in Gmail 421 4.7.0 temporary deferrals this month for clients who had valid DKIM and SPF, but were still using a mailto-only List-Unsubscribe header" ([comment](https://reddit.com/r/emailmarketingnow/comments/1yf2h31/what_changed_in_email_deliverability_this_month/19tt7u8jzzfkx/)). Vendor guides say a generic 421 4.7.0 means rate-limiting ([Mailercloud](https://www.mailercloud.com/blog/gmail-421-4-7-0-4-7-28-deferrals)). Not corroborated.

### Postmaster Tools v2 (Compliance status)

- **Dashboards.** v2 has eight: Compliance status, Spam rate, IP Reputation, Domain Reputation, Feedback loop, Authentication, Encryption and Delivery errors ([Gmail Help](https://support.google.com/mail/answer/14668346?hl=en)).
- **What Compliance status checks.** For all senders: SPF and DKIM, DNS records, formatting, encryption and the user-reported spam rate. For bulk senders only: DMARC, one-click unsubscribe and "honor unsubscribe" (removal "within 48 hours").
- **Status values.** Each check shows Compliant, Needs work or **No data found** ("not enough email"). Compliance is a rolling multi-day average. Google says to check "after 7 days".
- **Retirements, no dates yet.** The v1 API will be retired, and the Domain and IP Reputation dashboards are being replaced. Google says "Stay tuned for more information on timing" ([Gmail Help](https://support.google.com/mail/answer/16594218?hl=en)).
- **Not in the window.** Nothing in the window shows a v2 change after November 2026.

### Yahoo

- **No change found.** Yahoo's Sender Hub still says bulk senders stay below a **0.3%** complaint rate and use a List-Unsubscribe header with one-click, preferably RFC 8058 POST. Requests are processed "within 2 days". One-click is required only for promotional or marketing mail, and Yahoo publishes no volume threshold ([best practices](https://senders.yahooinc.com/best-practices/), [FAQ](https://senders.yahooinc.com/faqs/)).

### Microsoft (Outlook.com, Hotmail, Live)

- **Published rule unchanged.** It still covers senders of more than 5,000 messages a day to consumer Outlook.com. They need SPF and DKIM passing and DMARC of at least p=none, aligned. Rejection reads "550 5.7.515" ([Tech Community](https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730)).
- **New in the window: a Microsoft incident hit low-volume senders with no DMARC.** dmarcian reports these points ([dmarcian, 9 Nov 2026, updated 13 Nov](https://dmarcian.com/outlook-rejects-domains-no-dmarc-record/)):
  - From 5 Nov 2026, Outlook.com, Hotmail, Live and MSN rejected mail from domains with **no DMARC record**, with "550 5.7.1 Message rejected: Message lacks SPF/DKIM/DMARC Auth Records (AS9031519)".
  - It hit low-volume senders whose SPF and DKIM passed.
  - Microsoft confirmed it as "a faulty update to its spam rules" (incident EX1545193, 6 to 9 Nov) and rolled it back.
  - A Reddit report agrees: "between 5 and 9 November Outlook.com was bouncing mail from domains with no DMARC record at all" ([comment](https://reddit.com/r/emailmarketingnow/comments/1yf2h31/what_changed_in_email_deliverability_this_month/19trltg3vdokg/)).
  - The rule is officially not in force, but it shows where Microsoft's filters are heading.
- **Community advice in the window:**
  - Split results by recipient provider, because "outlook is quietly tanking while google still looks normal" ([thread](https://www.reddit.com/r/EmailOutreach/comments/1yhq6wy/are_u_separating_cold_email_results_by_recipirnt_provider/)).
  - Seed tests on personal Outlook accounts "filter way looser than corporate tenants" ([comment](https://reddit.com/r/Coldemailing/comments/1yidtzn/first_two_months_of_cold_emailing_results/19tyzetmyexxd/)).

### Spamhaus HELO and FCrDNS

- **Published guidelines.** Spamhaus published sender guidelines on 21 Oct 2026 ([Teneo](https://www.teneo.be/guides/spamhaus-helo-ptr-a-record-requirement-november-2026/)). The page says: "Starting in November 2026, we are gradually rolling out a requirement for every sending IP to have a valid HELO" ([spamhaus.org/sender-guidelines](https://www.spamhaus.org/sender-guidelines/)). No end date is given. It was discussed on HN on 16 Nov ([HN](https://news.ycombinator.com/item?id=50523784)).
- **HELO.** It must resolve to the connecting IP and stay the same across connections. Placeholder or provider-default names are treated as signs of compromise.
- **FCrDNS.** Every sending IP needs a PTR to an FQDN that resolves back to the same IP.
- **Authentication and DMARC policy.** SPF and DMARC are required, SPF within 10 lookups. DKIM keys must be at least 1024-bit (2048 recommended), with d= aligned to From. Do "not remain at p=none permanently".
- **Bounces and unsubscribes.** Overall bounce rate must stay below **5%**. Unsubscribes must be actioned within **2 days**.
- **Opt-in.** Bulk mail goes only to confirmed opt-in: "If no opt-in is received, do not send email to that address." Spamhaus gives no complaint-rate figure.
- **Penalties.** Non-compliant IPs risk listing on CSS or XBL. "Using an engagement inflation service will result in the IP or domain being listed." Spamhaus does not name warm-up networks, but shared warm-up pools are a form of engagement inflation.
- **Hosted mailboxes are an open question.** Teneo notes that Microsoft 365's HELO names differ from its PTR names, and that how Spamhaus treats hosted platforms is unresolved. Google Workspace already meets Google's own PTR rule.

### Other items in the window

- **Google Workspace suspension wave, 4 to 6 Dec 2026.** It is already covered in [2026-12-ws4-sending-stack.md](2026-12-ws4-sending-stack.md#ban-sweeps-last-30-days). Community advice in the window is to keep cold domains in a **separate Workspace tenant**, because "an abuse suspension locks the whole admin account including your main mail" ([comment](https://reddit.com/r/EmailOutreach/comments/1yb2oq6/cold_email_domains_in_our_main_google_workspace/19tjgstdt2rxd/), single source).
- **Gmail stops "Send mail as" for third-party addresses in January 2027.** Workspace aliases are not affected ([Gmail Help](https://support.google.com/mail/answer/22370?hl=en)). This only matters if someone replies through a personal Gmail account set to "send as" a non-Google address.
- **Delayed bounces.** A cold-email platform builder notes that SMTP returns 250 OK, then "the actual bounce (550 5.1.1 or 550 5.7.26) lands as a DSN email 2 to 6 hours later, sometimes in the Junk folder" ([thread](https://www.reddit.com/r/Coldemailing/comments/1yhi6im/i_spent_this_year_building_a_cold_email_platform/)). Bounce rates computed at send time understate the real rate.

## Implications for our engine

Our setup: about 20 per mailbox per day, 10 Google inboxes, Instantly, plain text, no tracking, one link at most, RFC 8058 header, business hours AEST.

1. **We are far below every bulk threshold.**
   - About 200 a day in total, most to installers on their own domains (Workspace or M365), not to personal Gmail or Outlook.com.
   - Google's 5,000-a-day rules, Microsoft's 5,000-a-day rule and Yahoo's bulk rules do not formally apply.
   - The "all senders" rules do apply: SPF, DKIM, PTR, TLS, a spam rate under 0.3%, and DMARC in practice (see point 3).
2. **Postmaster Tools will mostly show "No data found" at our volume.** It needs enough mail to personal Gmail.
   - Do not use it as our complaint monitor.
   - Build our own proxy instead: negative replies, "3" or unsubscribe replies, and List-Unsubscribe hits, per mailbox and per recipient provider.
   - Our stop rule (0.1% warn, 0.3% stop) must run on this proxy. At 200 a day, 0.3% is fewer than one complaint a day, so use a rolling 7-day count rather than a daily rate.
3. **Publish DMARC on every sending domain before the first send** (p=none with rua to start).
   - This is already an assumption, but the 5 to 9 Nov Outlook incident shows that a domain without DMARC can be hard-bounced even at low volume.
   - Plan to move to p=quarantine after reports are clean. Spamhaus says do not stay at p=none for good.
4. **The RFC 8058 header must be DKIM-signed.**
   - Send both `List-Unsubscribe: <https://...>, <mailto:...>` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`.
   - RFC 8058 requires a valid DKIM signature that covers both headers.
   - One report says mailto-only headers are being deferred by Gmail.
   - Instantly's `insert_unsubscribe_header` is undocumented (see the sending-stack open questions). Send a test to a Gmail seed and check the raw headers, the DKIM `h=` list, and whether Gmail shows the "Unsubscribe" link.
5. **Unsubscribe processing time.**
   - Google says 48 hours, Yahoo and Spamhaus say 2 days, and the Spam Act says 5 business days.
   - Build for **suppression within 24 hours**, from both the one-click POST and the "3" reply, across all 10 inboxes and every campaign.
6. **Bounces.**
   - Keep the <2% stop rule.
   - Count DSNs that arrive hours later: poll replies and inboxes, not only the `email_bounced` webhook at send time.
   - Spamhaus's 5% is a listing line, not a target.
7. **Spamhaus HELO and FCrDNS do not affect Google-hosted inboxes.** Google's outbound IPs have valid FCrDNS. They do matter if we add an SMTP or Microsoft share (as suggested in the sending-stack doc). Check HELO, PTR and A records with Spamhaus's checker before adding any SMTP mailbox.
8. **Warm-up is a listing risk.** Spamhaus lists IPs or domains for "engagement inflation", and the December Google wave is suspected to follow shared warm-up pools.
   - Prefer a slow organic ramp: about 5 a day rising to 20, over 2 to 3 weeks.
   - Keep Instantly warm-up minimal or private, not a large shared pool.
9. **Keep cold domains in their own Workspace tenant,** separate from growvera.com.au's mail.
10. **Plain text with no tracking already matches the evidence.** One community test in the window found 100-word copy went to spam in Outlook while 30 to 40 word copy reached the inbox ([comment](https://reddit.com/r/Coldemailing/comments/1yidtzn/first_two_months_of_cold_emailing_results/19tyvqqk9w2f4/), single seed test).

## What changed since the 13 Dec 2026 report

| Report assumption | Status |
|---|---|
| Bounce <2% | **Holds.** Community consensus is <2%. Spamhaus's hard line is 5%. Add a rule to count delayed DSNs. |
| Complaints <0.1%, stop at 0.3% | **Holds.** Google's thresholds match. Yahoo uses 0.3%. **Change:** Postmaster will not report at our volume, so measure it ourselves with a rolling count. |
| 20 to 25 per mailbox per day | **Holds.** Community figures in the window are 15 to 20 per inbox per day after 2+ weeks of warm-up. No provider publishes a per-mailbox cap. Start at the low end. |
| SPF, DKIM, DMARC | **Holds, and is stricter.** DMARC is now effectively required even at low volume (Outlook incident). Plan p=quarantine later (Spamhaus). Use 2048-bit DKIM. |
| No tracking | **Holds.** Matches the guidance. |
| 3 emails over about 10 days | **No deliverability evidence either way** (see the AU cold email doc). |
| Subjects 2 to 4 words, lowercase | **No deliverability evidence either way** (see the AU cold email doc for reply-side evidence). |
| Numbered breakup with "3" = unsubscribe | **Holds, with an addition.** It does not replace the RFC 8058 header or a body opt-out line. Process "3" within 24 hours. |
| (new) RFC 8058 header | Must be DKIM-signed, with both the https and mailto forms. Verify Instantly's implementation. |
| (new) Spamhaus HELO and FCrDNS | Not relevant to Google inboxes. It is a gate for any SMTP or M365 share. |

## Open questions

- Does Instantly's `insert_unsubscribe_header` emit `List-Unsubscribe-Post: List-Unsubscribe=One-Click` with an https URI we control, and is it inside the DKIM signature? This needs a live test send.
- Is the Gmail 421 deferral for mailto-only headers real and spreading? It is one comment so far.
- Will Microsoft re-introduce a DMARC check for low-volume senders on purpose? Watch the M365 and EOP message center.
- What share of target installers' MX is Google, M365 or other? This decides which filter matters most. It can be measured from MX lookups on the hand-copied list without sending anything.
- Spamhaus's opt-in rule ("If no opt-in is received, do not send") conflicts with cold email by definition. At our volume the practical risk is spamtrap hits on a domain listing (DBL), which hand-copied, recent, role addresses keep low. This is a judgement, not evidence.
- **Conflict with the repo's hard rules.** This brief assumes an engine that sends through Instantly. AGENTS.md says "the system never collects addresses and never sends", and that the owner sends each email from the owner's mailbox. The owner needs to decide this before WS4 builds a sender.
