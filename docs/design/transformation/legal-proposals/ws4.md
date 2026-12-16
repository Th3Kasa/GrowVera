# WS4 outreach: proposed compliance wording, for the owner's decision

Written 15 Dec 2026, updated 16 Dec 2026 for the new positioning (booked quote visits, `docs/plans/2026-12-lead-offer-pivot.md`). Proposals only. **This is not legal advice.** **Nothing here is used in any draft** in `docs/growth/outreach-drafts/`. Each item is a proposal for the owner to accept, change or decline, and some may need a lawyer. Statements of law below are what I read or recall, **for the owner or lawyer to confirm, not legal advice**. I did not re-read the Act for this file. The Spam Act reading used by the project is in `docs/growth/law-check.md` (Spam Act 2003 compilation of 10 Mar 2016 and Spam Regulations 2021, read 10 Dec 2026), and ACMA's own pages were not verified there.

## Open question that decides items 1 and 2

Is an editorial pitch a "commercial electronic message" (Spam Act 2003 s6)? Section 6 covers messages that offer to supply, advertise or promote goods or services. The drafts offer a free guide and do not sell anything, but the linked pages carry a closing prompt for the free Scorecard (which, after the pivot, leads to the free 10-visit trial), and GrowVera's purpose is commercial. Whether a message sent through a website contact form is an "electronic message" sent to an "electronic address" (s5) is a second question I have not resolved. **If the owner's lawyer says these pitches are not commercial electronic messages, items 1 and 2 are unnecessary.** Until then, the safe default is below each item.

## 1. Sender identification line (ABN) on contact-form and email pitches

- **Proposed text:** `Basem, GrowVera, ABN 50 329 139 726, growvera.com.au` (replacing the three-line sign-off). The project's public identity line is the trading name and ABN only (`PUBLIC_IDENTITY_LINE` in `src/lib/site.ts`); no street address.
- **Applies to:** drafts 01 to 08.
- **Why:** Spam Act s17 asks that a commercial message clearly and accurately identify the sender and give accurate contact details that stay valid for at least 30 days (as read in `docs/growth/law-check.md`, row 8). An ABN is not obviously required by s17 itself. The growvera-copy skill adds it as a house rule for sales email. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** keep the current sign-off: name, business, website. The reply address is whatever the contact form or mailbox supplies.

## 2. Opt-out line on emails to published role addresses

- **Proposed text:** `If you would rather not hear from me, reply "no" and I will not write again. Removal within 2 business days.`
- **Applies to:** drafts 05 and 06 only, and only if the owner sends by email (to the news address published by HVAC&R News, or the admin address published by the Smart Energy Council) instead of the form. It would not apply to contact forms, which have no sender address to reply to in the usual sense.
- **Why:** Spam Act s18 requires a functional unsubscribe facility in commercial messages, and the project's own policy is removal within 2 business days (`law-check.md` rows 9 and 10; the Act allows up to 5 business days, Sch 2 cl 6). Separately, sending a commercial message to an address relies on consent. A role address published on the organisation's own site may give inferred consent under Sch 2 cl 4(2), but only if the message is relevant to the role, there is no "no unsolicited messages" notice, and publication was conspicuous (law-check rows 2 to 6). A news-tips address and a general admin address may not both fit a pitch about a guide. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** send only through the forms (drafts 05 and 06 both have one), and never by email.

## 3. How Basem's details appear on journalist-request platforms

- **Proposed text (profile contact details):** display name `Basem, GrowVera`; business `GrowVera, Sydney`; website `growvera.com.au`; contact by the published business address `help@growvera.com.au` only. No personal mobile, no personal email, no street address. Optional ABN line: `ABN 50 329 139 726`.
- **Proposed text (profile disclosure line):** `GrowVera is new and does not yet have a client list.` (Still true after the pivot: there are no clients, results or booked-visit counts to cite.) Used only if a platform asks for background, or if the owner prefers to say so up front.
- **Applies to:** drafts 09 to 12, if the owner signs up.
- **Why:** Australian Consumer Law s18 (misleading or deceptive conduct in trade or commerce, Competition and Consumer Act 2010 Sch 2) means a profile should not suggest a bigger business, a team or a track record that does not exist. Privacy: personal details placed on a third-party platform are covered by that platform's terms and privacy policy, which the owner must read before signing up. Whether the platform's terms give it rights to reuse the profile is for the owner to check. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** use the bio text in drafts 09 to 12 as written, with name, business and website only, and no phone, no ABN and no disclosure line.

## 4. Disclosure of commercial interest in a pitch

- **Proposed text:** `Disclosure: GrowVera sells quote-visit booking services to solar and HVAC installers.` One line, placed above the sign-off. Deliberately general: no prices, no mention of ads, the trial or packages, and nothing that implies results.
- **Applies to:** drafts 01 to 08.
- **Why:** an editor or partner may reasonably want to know a free resource comes from a business with something to sell. Leaving it out of a short message is not clearly misleading, because the message says what GrowVera does ("helps solar and HVAC installers reply to homeowner enquiries quickly and get them booked in for quote visits"), but ACL s18 and s29 turn on the overall impression. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** rely on the existing sentence in each draft that says what GrowVera does.

## 5. Statement that nothing is asked or offered in return

- **Proposed text:** `Nothing is needed in return.` (draft 08 already uses a version of this, because that target is a vendor.)
- **Applies to:** any of drafts 01 to 08 where the owner wants it, mainly 06, 07 and 08.
- **Why:** this is a house rule (no value for a link, `docs/research/claude-seo/strategy.md` section 7), not a legal requirement I can cite. It is listed so the owner decides consistently. The risk is that saying it draws attention to links. For the owner to decide.
- **Default if the owner says no:** leave it out of drafts 01 to 07 as written, and keep the existing line in draft 08.

## 6. Naming Meta ads, or the booked-visit service, in a pitch or profile

- **What is new:** GrowVera now sells booked quote visits using Facebook and Instagram ads run in the installer's own Meta ad account. The drafts do not mention ads, the packages, the free 10-visit trial or prices. The only description is "helps solar and HVAC installers reply to homeowner enquiries quickly and get them booked in for quote visits". The long profile bio in drafts 09 to 12 has one optional sentence naming Facebook and Instagram ads in the installer's own account, marked for the owner to delete.
- **Proposed text if the owner wants ads named:** `Any ads run in the installer's own Facebook and Instagram ad account, and the installer pays Meta directly.` Nothing about visits, leads or revenue produced.
- **Why it raises questions:** (a) an editorial or profile line that promotes a service is advertising, so ACL s18 and s29 apply to it as to any promotion, and a statement about future results needs reasonable grounds (Competition and Consumer Act 2010 Sch 2 s4, as I recall it); with no clients or results, no outcome wording should appear. (b) Whether naming Meta needs any trade mark or platform-terms care (use of "Facebook", "Instagram" and "Meta" as plain descriptive names, no logos, no suggestion of endorsement or partnership) is unchecked. (c) Whether the ad claims and the free-trial terms (Terms clause 20) are settled is WS3's work, and nothing here should get ahead of it. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** leave ads out of every pitch and profile, as the drafts do now (delete the ads sentence from the long bio).

## 7. "A Sydney business" and "new" as self-descriptions

- **Proposed text:** `a Sydney business` in pitches and profiles; `GrowVera is new` where a profile asks for background.
- **Why:** the earlier "a small Sydney business" rested on a Google Business Profile, which GrowVera does not have, so it was dropped. "Sydney business" matches the live About page ("GrowVera is a Sydney business run by Basem") and `areaServed` Greater Sydney in `src/lib/site.ts`. "Small" has no live basis. Under ACL s18, a self-description should match what the public site says on the day. For the owner or lawyer to confirm, not legal advice.
- **Default if the owner says no:** say only "GrowVera" with no location.

## Not proposed

- Any consent request wording. No draft asks "may I email you?" and none should.
- Any wording about the free 10-visit trial, the packages or prices in a pitch. They are not offered to editors, so no wording is proposed.
- Any claim of a lawyer's approval. The 10 Dec law check records that no written legal okay exists (`law-check.md`).
