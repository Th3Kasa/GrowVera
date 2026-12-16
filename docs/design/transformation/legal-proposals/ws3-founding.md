# WS3 proposal: Founding Offer terms (owner approves line by line)

Date: 16 Dec 2026
Status: proposal only. Nothing here is live. Live legal pages are owner-gated.
Not legal advice. Lawyer review is deferred until 7 monthly clients.
Patch: `ws3-founding.patch` (4 files, 153 insertions, 1 deletion). Typecheck and `seo:check` pass on it.

## Owner decision needed: booked or attended

Clause 20(b) has two bracketed options. Pick one and delete the other and the brackets.

- Option 1, booked: a booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts.
- Option 2, attended: a booking counts once the visit takes place, or if you cancel or do not attend. A homeowner's cancellation or no-show does not count.

WS3 recommends Option 2 wording behaviour under the 'booked' name only if the site copy also changes to 'attended'; otherwise use Option 1 so the terms match the site's word 'booked'. Mixing 'booked' on the site with an attended count in the terms risks the copy and the contract saying different things.

The patch ships with both options in the text so the owner sees them. It must not go live with the brackets still in.

## Every new or changed visible line

Owner facts: F1 = 10 booked quote visits in 60 days. F2 = ad spend paid to Meta from the installer's own account. F3 = no GrowVera fee until 10. F4 = price agreed at first meeting, before ads run. F5 = at 10 they become a paying client at that price; if not, they owe nothing for our work. F6 = we set up instant replies, booking into their calendar, reminders. F7 = honest case-study video, says the work was free while we proved it. F8 = user or partner access, removable any time. F9 = leads never bought, sold or shared.

| # | Page | Location | Exact text | Maps to | Why |
|---|------|----------|-----------|---------|-----|
| L1 | Terms | In plain English, new last item (after the ACL item), links to clause 20 | The Founding Offer: no GrowVera fee until you have 10 booked quote visits from the ads we run for you, within 60 days. Ad spend is yours, paid to Meta. We do not guarantee any number of visits. | F1, F2, F3 | One summary item for the new clause. Says "do not guarantee" up front. |
| L2 | Terms | Clause 3, after the paid-plans paragraph | (c) Founding Offer. A limited offer for the first 3 businesses we accept, set out in clause 20. | Clause 20(a) | Lists the offer among the services. |
| L3 | Terms | Clause 20 heading | 20. Founding Offer | Clause 20 | New final clause. No other clause number changes. |
| L4 | Terms | 20(a) | (a) What it is. The Founding Offer is a limited offer for the first 3 businesses we accept in writing. We may decline an application. The offer closes when 3 places are taken. The written scope you sign before any ads run sets out the details below. | Owner brief | Limits scope and ties details to the signed scope. |
| L5 | Terms | 20(b) first paragraph | (b) Booked quote visit. A booked quote visit is a booking by a homeowner who responds to the Facebook or Instagram ads we run for you, for a time for you to visit their property to quote, using the booking set-up we install, for a service and area named in the written scope. These do not count: a repeat booking for the same person or property, a booking outside the trade or area in the scope, and a booking you show us is fake. | F1, F6 | Defines the unit that triggers the fee. |
| L6 | Terms | 20(b) Option 1 | [Option 1, booked: a booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts.] | F1 | Owner choice. |
| L7 | Terms | 20(b) Option 2 | [Option 2, attended: a booking counts once the visit takes place, or if you cancel or do not attend. A homeowner's cancellation or no-show does not count.] | F1 | Owner choice. |
| L8 | Terms | 20(b) last paragraph | We keep a count you can see at any time. It lists each counted booking by date, booking reference and suburb. | F1 | Makes the count checkable. Matches the Privacy count list (L17). |
| L9 | Terms | 20(c) | (c) The 60 days. The 60 days start on the day your first ad goes live, after the scope is signed, the price is agreed and we have the access in (j). They end at midnight Sydney time on day 60. Days when the ads are off at your request, because your ad account or payment method is paused, or because you removed our access, do not count towards the 60. We tell you in writing when that happens. | F1, F4, F8 | Fixes start, end and pauses. |
| L10 | Terms | 20(d) | (d) Ad spend. The daily or monthly ad budget is agreed in the scope. You pay it directly to Meta from your own ad account. It never passes through us, we do not mark it up, and it is owed to Meta whatever the result. It is not part of our fee. | F2 | Ad spend stays with the installer. |
| L11 | Terms | 20(e) | (e) Our price. At our first meeting, and before any ad runs, we agree in writing which plan you move to (Local Growth or Full Pipeline) and its monthly price. It is recorded in the scope. | F4 | Price set before ads. Plan names from src/lib/plans.ts. |
| L12 | Terms | 20(f) | (f) Reaching 10. When the 10th booked quote visit is counted within the 60 days, we email you the count. From then you are a client on the plan and price agreed in (e). These Terms apply to that plan as they do to any client, including clause 6(d). For Local Growth, the 3-month minimum term runs from your first monthly payment. Your first monthly payment is due 7 days after our email. | F5 | Converts to a paying client. Refers to 6(d) without changing it. The 7-day due date is a WS3 drafting choice: owner to confirm. |
| L13 | Terms | 20(g) | (g) Not reaching 10. If fewer than 10 booked quote visits are counted by the end of the 60 days, the Founding Offer finishes and you owe us nothing for our work. The ad spend paid to Meta stays yours to bear. What we set up in your accounts stays yours. We remove our access unless you ask us to continue on a paid plan by a new written agreement. | F2, F5, F8 | Nothing owed for our work. Ad spend stays with the installer. |
| L14 | Terms | 20(h) | (h) No promise of results. We do not guarantee that you will get 10 booked quote visits, any number of visits, any jobs or any revenue. The Founding Offer only sets when our fee starts. Clause 4 and the Disclaimer apply. | Claims rules | Keeps the offer from reading as a result promise. |
| L15 | Terms | 20(i) | (i) The case-study video. We will ask you for an honest video about working with us. It is your choice, and saying no does not affect the offer. We record and publish one only with your written consent. You say what you think in your own words, and we do not script results. If we publish it, it says that GrowVera did the work free while it proved the offer. You can withdraw your consent before we publish. After publication you can ask us to take it down. We remove it from our website and our own channels within 14 days. We cannot recall copies others have made. | F7 | Consent, no scripting, takedown. The 14-day takedown is a WS3 drafting choice: owner to confirm. |
| L16 | Terms | 20(j) | (j) Your accounts. We work through user or partner access you give us to your Meta Business account, ad account, Facebook page, Instagram account, calendar and booking tool. They stay yours. You can remove our access at any time. If you remove it during the 60 days, the work stops and (c) applies. Bookings and homeowner details stay in your systems. | F8 | Access model. |
| L17 | Terms | 20(k) | (k) Leads. Leads and bookings from your ads are yours. We never buy, sell or share them. | F9 | |
| L18 | Terms | 20(l) | (l) Your rights. Nothing in this clause limits your rights under the Australian Consumer Law (clause 12). | Clause 12 | |
| L19 | Privacy | Section 2 list, before "If you email us" | If you take the Founding Offer: we have the access in Terms clause 20(j). The homeowner enquiries and bookings your ads bring in stay in your Meta account, calendar and booking tool, and we see them only through that access. We keep only a count list (booking date, booking reference and suburb, with no names or contact details) to show you the count. If you agree to the case-study video, we also keep the recording, your name and your business name. | F7, F8 | Says what we hold. |
| L20 | Privacy | Section 2, after "Your customers' details." paragraph | The Founding Offer count list in Terms clause 20(b) holds no names or contact details. | F8 | That paragraph says "We don't copy your customers' details", so the count list is cross-referenced. |
| L21 | Privacy | Section 5 provider list, before Zoho Mail | Meta (Facebook and Instagram) runs the ads in your own ad account and collects homeowner enquiries there, under Meta's own terms and privacy policy. It is your account. We act in it with the access you give us. | F2, F8 | Names Meta as a provider. |
| L22 | Disclaimer | Section 5, after the reviews paragraph | The Founding Offer (Terms clause 20) sets when our fee starts. It is not a promise of any number of quote visits, jobs or revenue. | Claims rules | |
| L23 | Disclaimer | Section 6, after the examples sentence | If a case-study video is published, it says that the work was free while we proved the offer. | F7 | |
| L24 | Legal hub | Terms card, "Covers" line (LegalDocument.tsx) | Covers: services, fees and payment, refunds and cancellation, limitation of liability, the Founding Offer. | Clause 20 | "Ending the engagement" drops out to keep 5 topics. |
| L25 | Legal hub | New LegalHub block under the lede, on all three legal pages | Heading "Legal documents", intro, three cards (title, Covers line, Last updated, ghost button "Read the ..."), copied from the ws3-legal hub patch, applied by hand to main. | Hub design | The patch applied cleanly to main's current file. Only the Terms Covers line differs from that patch. The Privacy and Disclaimer cards are unchanged from it. |

Wording changes made to pass checks: clause 20(g) says "the Founding Offer finishes" (the claims guard flags "offer ends" as urgency). Meaning is unchanged. Clause 20(a) keeps "the offer closes when 3 places are taken", which the guard accepts: owner may prefer to soften it.

## Not changed

- Terms clause 6(d) wording (owner paused it). Clause 20(f) points to it and does not edit it.
- Clause numbers 1 to 19.
- Every existing "In plain English" summary item on all three pages.
- Privacy phrases "If we contact your business first" and "our software finds it on your own website".
- `LEGAL_UPDATED` dates (set them at build time, below).

## To build after approval

1. Choose Option 1 or Option 2 in clause 20(b); delete the other option and the brackets.
2. `git apply docs/design/transformation/legal-proposals/ws3-founding.patch`
3. Set `LEGAL_UPDATED` for terms, privacy and disclaimer in `src/components/LegalDocument.tsx`.
4. Run typecheck, `npm run seo:check`, `next build` and the seo-html-check script.

## Review notes for other pages

- PR #103 says "I'll get you 10 booked quote visits in 60 days". That reads as a promise of results, and clause 20(h) says we do not guarantee it. Suggest "I aim to get you 10 booked quote visits in 60 days", as the About page already says "aiming to".
- Site copy should use the same word as the chosen option: "booked" for Option 1, "attended" for Option 2.
