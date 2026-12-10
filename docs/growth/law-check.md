# Law check: cold B2B email to installers

Prepared 10 Dec 2026 for the owner's decision of the same day: first contact by cold email, to addresses copied by hand. This is a reading of the law as published, not legal advice.

## Sources

| Source | Version read | Status |
|---|---|---|
| Spam Act 2003 (Cth) | Compilation No. 10, compilation date 10 Mar 2016 (C2016C00614), shown as the latest version on legislation.gov.au on 10 Dec 2026 | Read. Quotes checked against the saved text. |
| Spam Regulations 2021 | F2021L00285, as made, in force from 1 Apr 2021 | Read |
| Competition and Consumer Act 2010, Sch 2 (Australian Consumer Law) | Compilation No. 168, 27 Oct 2026 | Read: s18, s29, s34 |
| Privacy Act 1988 (Cth) | Compilation No. 104, 4 Jun 2026; the 2024 amending Act's commencement table also checked | Read: s6D, s6EA, APP 3, APP 5, APP 7 |
| ACMA spam guidance | — | **Not verified.** ACMA's site did not answer, and only paraphrased search summaries were available (consistent with the Act). |
| OAIC APP 7 guidance; ACCC advertising guidance | — | **Not verified.** Both sites block automated access. |

Raw text was saved during the session but is not committed. The quotes below are exact.

## What the law requires, and how the system meets it

| # | Requirement (source) | Exact text, abridged | How the system enforces it |
|---|---|---|---|
| 1 | Our email is a commercial electronic message (Spam Act s6(1)(d), (f)) | "...to offer to supply goods or services ... to advertise or promote a supplier ... of goods or services" | Every first-contact email is treated as one. All of rows 2–10 apply. |
| 2 | Publication alone is not consent (Sch 2 cl 4(1)) | "consent ... may not be inferred from the mere fact that the relevant electronic address has been published" | The system never infers consent from an address alone. Each address needs the full evidence record in rows 3–6. |
| 3 | Which addresses qualify (Sch 2 cl 4(2)(a)) | An address that lets the public message "(v) a particular self-employed individual", "(ii) a particular director or officer", or "(vii) ... a group of individuals ... performing a particular function, or fulfilling a particular role, within the operations of an organisation" | For each address the owner records which limb applies: **owner** (a sole trader's own address, or a named owner or director) or **role** (the business's published enquiries or sales address). Any other address, such as a named staff member, is refused. |
| 4 | Conspicuously published, with the business's agreement (cl 4(2)(b), (c)) | "the electronic address has been conspicuously published" and "it would be reasonable to assume that the publication occurred with the agreement of" the person or organisation | Only addresses shown on the installer's **own website** are accepted, with the page URL and the date seen. Directories, social media and guessed addresses are refused. |
| 5 | No "no spam" statement (cl 4(2)(d)) | "...not accompanied by ... a statement to the effect that the relevant electronic account-holder does not want to receive unsolicited commercial electronic messages at that electronic address" | The owner must tick "checked: no such statement near the address". The system also scans the fetched contact page for phrases like "no unsolicited", "no marketing" or "no spam", and blocks the address if one appears. |
| 6 | The message is relevant to their role (cl 4(2)(e)–(g)) | "...so long as the messages are relevant to ... the work-related business, functions or duties ... the function or role concerned" | The only first-contact email is about the installer's own website enquiry path, sent to the owner or the enquiries or sales function. Nothing else is sent. |
| 7 | The sender must be able to show consent (s16(5)) | "A person who wishes to rely on subsection (2) ... bears an evidential burden" | The evidence record (address, URL, date, limb, statement check, who checked) is kept append-only for each address and is never edited. |
| 8 | Accurate sender identity, valid for 30 days (s17(1)) | "clearly and accurately identifies the individual or organisation who authorised the sending ... reasonably likely to be valid for at least 30 days" | The sender block (name, legal name, ABN, phone, postal address) comes from `lib/site.ts SENDER`. Drafts are refused until it is recorded. |
| 9 | Unsubscribe (s18(1); Regulations reg 7) | "a statement to the effect that the recipient may use an electronic address set out in the message to send an unsubscribe message ... clear and conspicuous ... capable of receiving ... at least 30 days"; reg 7: no premium service, no fee, no personal information, no "log in to an existing account" | Every email says "Reply STOP and I'll remove you within 2 business days." A reply to our own address is the unsubscribe message: free, no login. The signed unsubscribe link is added too, because the Privacy Policy promises one. Lint rejects an email without both. |
| 10 | Withdrawal takes effect within 5 business days (Sch 2 cl 6(1)) | "...takes effect at the end of the period of 5 business days beginning on ... the day on which the message was sent" | We act within 2 business days (`suppress`, which also puts the lead's evidenced address on the site's do-not-contact list through the CRM store, the same list the unsubscribe link writes to; if the CRM is not configured it tells the operator to add it by hand). Every draft and every send checks suppression first. |
| 11 | No sending to an address that does not exist (s16(6)) | — | A bounce is recorded and that address is never used again. |
| 12 | No address-harvesting software (Part 3, ss20–22; s4 definition) | "software that is specifically designed or marketed for use for: (a) searching the internet for electronic addresses; and (b) collecting ... those electronic addresses" | No code collects addresses. An address enters only when a person types it in (`npm run leads -- contact add`). A test asserts the site check never returns an email address. |
| 13 | No misleading claims (ACL s18, s29(1)(b), (g), (h)) | "must not ... engage in conduct that is misleading or deceptive"; no "false or misleading representation that services are of a particular standard ... or have ... performance characteristics ... benefits" | One dated fact that was checked, under 14 days old, and confirmed by the owner on the day of approval. `lib/claims.ts` bans loss, causal and outcome claims. No affiliation is claimed. |
| 14 | Privacy: GrowVera's policy says "We follow the Australian Privacy Principles" | APP 3.2 (collect only what is reasonably necessary); APP 5.1/5.2(b) (tell people when information came from someone else, and how); APP 7.8 (APP 7 does not apply to the extent the Spam Act applies) | The email says where the address came from ("I found this address on your website's contact page on <date>"). Only the business address is stored. **The Privacy Policy must be updated before the first cold email** (row 15). |
| 15 | The published Privacy Policy must match what we do (ACL s18) | Policy today: "We send it only if you tick the box" | The Privacy Policy update is drafted in this PR. **No cold email until it is merged and live.** |

## Follow-ups and replies

- **Follow-ups (day +3 and day +8).** Consent inferred under cl 4(2) is consent "to the sending of commercial electronic messages to that address, so long as the messages are relevant", which covers more than one message. Each follow-up goes to the same evidenced address, is about the same subject, carries the same sender block, STOP line and unsubscribe link, and is approved one at a time. A STOP or any opt-out ends it (cl 6), and suppression is checked before each one.
- **Replies other than an opt-out** go to the owner to answer personally. A reply asking for more is express consent; record it on their Leads row before sending anything else.

## Our own limits (policy, not law)

- At most 20 first-contact emails a week, approved one at a time and sent by the owner from the owner's mailbox. Nothing is sent automatically.
- One email, then at most two follow-ups (+3 and +8 days), then stop.
- Opt-outs are actioned within 2 business days; the law allows 5.

## For the owner to check (not verifiable here)

1. ACMA's spam guidance, especially "inferred consent" and "business-to-business": acma.gov.au/avoid-sending-spam.
2. OAIC APP Guidelines, Chapter 7: whether OAIC sees any APP 7 duty beyond the Spam Act for emails to sole traders.
3. Whether any Spam Act amendment after 10 Mar 2016 is in force; legislation.gov.au showed none.
4. Small business status under Privacy Act s6D (turnover A$3m or less). The policy chooses to follow the APPs anyway.
