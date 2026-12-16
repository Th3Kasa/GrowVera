# WS3 proposal: pivot to booked quote visits (Terms, Privacy, Disclaimer)

Date: 16 Dec 2026
Status: proposal only. Nothing here is live. Live legal pages are owner-gated.
Not legal advice. Lawyer review was deferred by the owner on 13 Dec 2026 until 7 monthly clients.
Source decisions: `docs/plans/2026-12-lead-offer-pivot.md` (branch `claude/quirky-turing-j753jx`) and PR #112 (`claude/ws6-delivery-ops`, `docs/delivery/founding-offer-system.md` sections 1 to 2.1, `migrations/0015_founding_booking.sql`).
Patch: `ws3-pivot.patch` (Part A only, 4 files, 51 lines added and 45 removed). It applies cleanly to origin/main 0b33535 (`git apply --check`). Typecheck and `npm run seo:check` pass with it applied. Every added line passes `findBannedClaims` and `findNamedBannedPhrases` with no hits.
Dates: `LEGAL_UPDATED` is not changed in the patch. Set the three dates at build time, after approval.

Line numbers below are origin/main line numbers. "Before" is the current text. Apostrophes are shown as typed. The source uses `&apos;` in JSX.

## Part A: apply now

### Terms (`src/app/terms/page.tsx`)

**P1. Page description (line 10).**
Before: Terms for the free GrowVera Scorecard and paid plans, including payments, refunds and Australian Consumer Law.
After: Terms for the free GrowVera Scorecard and monthly packages, including payments, cancellation and Australian Consumer Law.
Maps to: metadata. Why: names the packages, not "paid plans". "refunds" becomes "cancellation" because the new Terms make no refund promise beyond the law.

**P2. Summary item, prices (line 21, clause 5).**
Before: Paid plans are priced in Australian dollars, with no GST added.
After (clause link now "3"): The packages are Booked, Booked Plus and Booked Ultra, from $990, $1,650 and $2,950 a month. Prices are in Australian dollars, with no GST added. There is no setup fee and no fee per kW, lead or visit.
Why: owner decisions on packages, GST and fees.

**P3. Summary item, minimum term (line 22, clause 6(d)).**
Before: Local Growth has a 3-month minimum term, then runs month to month. Full Pipeline and Custom plans have no minimum term.
After: Every package runs month to month from the first monthly payment, with no minimum term.
Why: no minimum term decision. This is not the "no exit fee" line (see P37).

**P4. Summary item, cancelling (line 23, clause 6(d)).**
Before: You can cancel at any time by email. Cancelling takes effect at the end of the month you have paid for. If you cancel Local Growth inside its minimum term, the fees for the rest of that term stay payable, except in the cases listed.
After: You can cancel at any time by email. Cancelling takes effect at the end of the month you have paid for.
Why: the minimum-term sentence no longer exists.

**P5. Lede (line 32).**
Before: ...the free Enquiry & Visibility Scorecard and the paid plans. Prices are in Australian dollars (AUD), and no GST is added.
After: ...the free Enquiry & Visibility Scorecard and the paid packages. Prices are in Australian dollars (AUD), and no GST is added.
Why: wording only.

**P6. Code comment above 3(b) (line 60).**
Before: {/* Plan names and prices follow WS2's ladder (src/lib/plans.ts, branch claude/ws2-offer-scorecard). Keep them in step. */}
After: {/* Package names and prices follow src/lib/plans.ts. WS2 will rename the plans there: keep these in step. */}
Why: owner request. Not visible on the site.

**P7. Clause 3(b) (line 62).**
Before: (b) Paid plans. Stop the Leaks (our Enquiry Fix) is $990 one-off. Local Growth is from $1,350 a month. Full Pipeline is from $2,450 a month. A Custom plan, for several regions or brands, is quoted in writing. The monthly price for your plan is the one in your written scope. No GST is added to these prices. The monthly plans renew automatically each month, and Stripe charges your card each month until the plan is cancelled. Local Growth has a 3-month minimum term. Full Pipeline and Custom plans have no minimum term. Clause 6(d) sets out renewal reminders, the minimum term and how to cancel. The Stop the Leaks price is credited to your first month if a monthly plan starts within 14 days of paying for it.
After: (b) Packages. Booked is from $990 a month. Booked Plus is from $1,650 a month. Booked Ultra is from $2,950 a month, and adds Google search ads. The monthly price for your package is the one in your written scope. No GST is added to these prices. The packages renew automatically each month, and Stripe charges your card each month until the package is cancelled. Every package runs month to month from your first monthly payment, with no minimum term. There is no setup fee and no fee per kW, lead or visit. You pay ad spend directly to Meta, and to Google for Booked Ultra. It never passes through us and is not part of our fee. Clause 6(d) sets out renewal reminders and how to cancel.
Why: owner decisions. Removes Stop the Leaks, its credit sentence, Local Growth, Full Pipeline and Custom (Custom dropped by the owner, 16 Dec 2026; the live /pricing shows only the three packages since #119).

**P8. Clause 3, line after 3(b) (line 65).**
Before: Each paid plan is supplied under the written scope you agree before you pay. These Terms apply alongside that scope.
After: Each package is supplied under the written scope you agree before you pay. These Terms apply alongside that scope.
Why: wording.

**P9. Clause 3(c) (line 68).**
Before: (c) Founding Offer. A limited offer for the first 3 businesses we accept, set out in clause 20.
After: (c) Founding Offer. A limited offer for the first 5 businesses we accept, set out in clause 20.
Why: 5 places.

**P10. Clause 3, closing line (line 71).**
Before: The monthly plans in clause 3(b) are ongoing until cancelled under clause 6(d).
After: The packages in clause 3(b) are ongoing until cancelled under clause 6(d).
Why: wording.

**P11. Clause 5 (line 93).**
Before: ...Stripe charges that price by card in AUD: Stop the Leaks once, before the work starts, and a monthly plan each month. GrowVera does not store...
After: ...Stripe charges that price by card in AUD, each month for a package. GrowVera does not store...
Why: no one-off charge any more.

**P12. Clause 6(d) heading (line 118).**
Before: (d) Monthly plans.
After: (d) Packages.
Why: wording.

**P13. Clause 6(d) "Minimum term" bullet (line 121).**
Before: Minimum term. Local Growth has a minimum term of 3 months from the first monthly payment. After that, it runs month to month. Full Pipeline and Custom plans have no minimum term: they run month to month from the first monthly payment.
After: No minimum term. Every package runs month to month from the first monthly payment, with no minimum term.
Why: owner decision. See P37 for the optional "no exit fee" sentence, which is deliberately not here. The "Renewal reminder" and "Cancelling" bullets (lines 120 and 122) are unchanged.

**P14. DELETE clause 6(d) "Cancelling inside the minimum term" (line 123).**
Before (deleted): Cancelling inside the minimum term. If you cancel Local Growth before its minimum term ends, the monthly fees for the rest of the minimum term remain payable, except in the three cases below.
Why: no minimum term.

**P15. DELETE clause 6(d) "Leaving in month 1" (line 124).**
Before (deleted): Leaving in month 1. If we do not deliver the work the written scope sets for the first month by the date it gives, and the delay is not caused by you, you can leave at the end of that month by telling us by email before your second monthly charge. There is then no minimum term and no exit fee.
Why: it only existed as a way out of the minimum term. Cancelling any time replaces it. Flag: `MONTHLY_GUARANTEE` in claims.ts mirrors it (see Needs from other workstreams).

**P16. Clause 6(d) "If we breach" (line 125).**
Before: If we breach these Terms. If you end a plan under clause 16 because of our material breach, the rest of the minimum term is not payable, and we refund any fee you paid for a period after the date the plan ends.
After: If we breach these Terms. If you end a package under clause 16 because of our material breach, we refund any fee you paid for a period after the date the package ends.
Why: keeps the refund for the period after the end. Removes minimum-term text.

**P17. Clause 6(d) "If we change" (line 126).**
Before: If we change these Terms. If a change to these Terms would be to your detriment, clause 17 lets you end the plan before the change applies, with no exit fee, and the rest of the minimum term is not payable.
After: If we change these Terms. If a change to these Terms would be to your detriment, clause 17 lets you end the package before the change applies, with no exit fee.
Why: removes minimum-term text only. "plan" becomes "package". "with no exit fee" stays exactly as it is live today.

**P18. DELETE clause 6(e) (line 129).**
Before (deleted): (e) Stop the Leaks delivery. We deliver the agreed work list in the written scope within 7 days of scope sign-off, once you have given us the access it lists. If an item is late and the delay is not caused by you, we refund the late part: the part of the fee the written scope gives for that item. This is in addition to your rights under the Australian Consumer Law.
Why: Stop the Leaks is dropped. The next paragraph (line 132, "Nothing in this clause removes a cooling-off right that applies to you...") is about the whole of clause 6, not 6(e), so it stays.

**P19. Clause 10, customer data (line 166).**
Before: ...We do not copy it into our own systems or use it for any other purpose. If we become aware...
After: ...We do not copy it into our own systems or use it for any other purpose. The exceptions are the Founding Offer count records in clause 20(b) and the instant reply in clause 20(j), as the Privacy Policy describes. If we become aware...
Why: not in the brief. The count list already copies booking date, visit date, booking reference and suburb into our database, and the instant reply handles the homeowner's email address, so "we do not copy it" needs both exceptions. Owner to confirm. Under Option B only the instant-reply half falls away; the count-records exception stays.

**P20. Clause 16 (line 228).**
Before: Ending the engagement does not change what you have already paid for. If you end it because of our breach, clause 6(d) applies and the rest of any minimum term is not payable. If we end it for a reason other than your breach, the rest of any minimum term is not payable either.
After: Ending the engagement does not change what you have already paid for. If you end it because of our breach, clause 6(d) applies and we refund any fee you paid for a period after the date the package ends.
Why: removes minimum-term text. The last sentence has nothing left to say, so it goes.

**P21. Clause 17 (line 237).**
Before: A change that is to your detriment does not apply to a plan you already have during its minimum term unless you agree in writing. After the minimum term, it applies from your first monthly renewal at least 30 days after our email, and you can end the plan before then with no exit fee (clause 6(d)). A change never reduces...
After: A change that is to your detriment applies to a package you already have only from your first monthly renewal at least 30 days after our email, and you can end the package before then with no exit fee (clause 6(d)). A change never reduces...
Why: keeps the 30-day notice, the end-before-it-applies right and the paid-for rights. Removes minimum-term text. "with no exit fee" is the live wording and stays.

**P22. Clause 20(a) (line 259).**
Before: (a) What it is. The Founding Offer is a limited offer for the first 3 businesses we accept in writing. We may decline an application. The offer closes when 3 places are taken. The written scope you sign before any ads run sets out the details below.
After: (a) What it is. The Founding Offer is a limited offer for up to 5 businesses we accept in writing. They are solar, battery or ducted HVAC installers. We open places in stages. We may decline an application. The offer closes when 5 places are taken. During the 60 days our work is the work of the Booked package, as set out in the written scope. The written scope you sign before any ads run sets out the details below.
Why: 5 places, trades, staged opening (no dates, no urgency wording), trial at Booked service level. (b), (c), (d), (g), (h), (i), (k), (l) are unchanged.

**P23. Clause 20(e) (line 277).**
Before: (e) Our price. At our first meeting, and before any ad runs, we agree in writing which plan you move to (Local Growth or Full Pipeline) and its monthly price. It is recorded in the scope.
After: (e) Our price. At our first meeting, and before any ad runs, we agree in writing which package you move to (Booked, Booked Plus or Booked Ultra) and its monthly price. It is recorded in the scope.
Why: package names.

**P24. Clause 20(f) (line 280).**
Before: (f) Reaching 10. ...From then you are a client on the plan and price agreed in (e). These Terms apply to that plan as they do to any client, including clause 6(d). For Local Growth, the 3-month minimum term runs from your first monthly payment. Your first monthly payment is due 7 days after our email.
After: (f) Reaching 10. ...From then you are a client on the package and price agreed in (e). These Terms apply to that package as they do to any client, including clause 6(d). Every package runs month to month from the first monthly payment, with no minimum term. Your first monthly payment is due 7 days after our email.
Why: removes the Local Growth sentence. The 7-day due date is unchanged.

**P25. Clause 20(j) (line 292), instant reply exception (Option A).**
Before ends: ...Bookings and homeowner details stay in your systems.
After adds: The one exception is our instant reply. If the scope includes it, our server fetches the homeowner's email address from your Meta lead form when the enquiry arrives, uses it to send one email that names your business, and does not keep it. We keep the Meta lead id and times so we can count bookings (see the Privacy Policy).
Why: keeps all current text. Adds the exception so "stay in your systems" stays true.

### Privacy (`src/app/privacy/page.tsx`)

**P26. Section 2, Founding Offer item (line 78).**
Before: If you take the Founding Offer: we have the access in Terms clause 20(j). The homeowner enquiries and bookings your ads bring in stay in your Meta account, calendar and booking tool, and we see them only through that access. We keep only a count list (booking date, booking reference and suburb, with no names or contact details) to show you the count. If you agree to the case-study video, we also keep the recording, your name and your business name.
After: If you take the Founding Offer: we have the access in Terms clause 20(j). The homeowner enquiries and bookings your ads bring in stay in your Meta account, calendar and booking tool. We see them through that access, with one exception: if your scope includes our instant reply, our server fetches the homeowner's email address from your Meta lead form when the enquiry arrives, uses it to send one email with your booking link, and does not keep it. We keep Meta's lead id, your Facebook Page id, the times a lead was received, first replied to and booked, and whether the homeowner turned up. We also keep a count list of booking date, visit date, booking reference, suburb, ad source tags and status. None of these hold a name, email address or phone number. We read the homeowner's postcode in memory only, to check the area, and do not keep it. If you agree, we tell Meta that a lead booked, using only Meta's lead id (Meta's Conversions API). If you agree to the case-study video, we also keep the recording, your name and your business name.
Why: fields match PR #112 (`FoundingLeads`: LeadgenId, PageId, ReceivedAt, FirstReplyAt, BookedAt, ShowedAt; count list per section 2.1). WS6 to confirm at merge. SMS is not described.

**P27. Section 2, count-list sentence (line 89).**
Before: The Founding Offer count list in Terms clause 20(b) holds no names or contact details.
After: The Founding Offer count list in Terms clause 20(b) holds no names or contact details. Nor do the Meta lead records described in the Founding Offer item above.
Why: keeps the line true.

**P28. Section 2, new paragraph after P27.**
Before: (none)
After: If you answered an installer's ad. We act for that installer. If the installer has our instant reply switched on, we send you one email with a booking link. We get your email address from the form you filled in on Meta, use it for that one email and do not keep it. We keep Meta's lead id for your enquiry and the times we replied and you booked, with no name or contact details. We send you no other email. A reply to that email goes to the installer, so reply to tell the installer if you do not want to hear from them again. The installer's own privacy policy covers what the installer keeps. Questions: help@growvera.com.au.
Why: homeowner notice (APP 1 and 5).

**P29. Section 5, Meta line (line 164).**
Before: Meta (Facebook and Instagram) runs the ads in your own ad account and collects homeowner enquiries there, under Meta's own terms and privacy policy. It is your account. We act in it with the access you give us.
After: ...We act in it with the access you give us. When an enquiry arrives, Meta tells our server. If the instant reply is switched on for that client, our server fetches the homeowner's email address from the lead form to send that reply. If the client agrees, we also send Meta a booked event that carries only Meta's lead id (Meta's Conversions API).
Why: owner request.

**P30. Section 5, new Google Ads line, after Meta.**
Before: (none). The existing "Google" line (line 197) covers language models only, so it is not extended.
After: Google Ads (United States) runs the search ads in Booked Ultra, in your own Google Ads account, under Google's own terms and privacy policy. It is your account. We act in it with the access you give us. You pay Google directly.
Why: new provider for Booked Ultra. WS6 to confirm the delivery method.

**P31. Section 5, Zoho Mail line (line 167).**
Before: Zoho Mail (Australia) sends and receives our email at growvera.com.au, including the Scorecard, service emails and replies to you. We never use it for first-contact emails.
After: ...including the Scorecard, service emails and replies to you. It also sends the instant reply to a homeowner who enquired through an installer's ad. That email carries the installer's name, and a reply goes to the installer. We never use it for first-contact emails to businesses.
Why: owner request. Falls away under Option B.

**P32. Section 7, retention (after line 240).**
Before: the reply-speed list item ends "...with your client record if you become a client." (full stop)
After: the reply-speed item ends with a semicolon, and a new item follows: Founding Offer count records and Meta lead ids: [Option: 12 months after the Founding Offer finishes, or as client records if you become a client].
Why: owner choice, bracketed. It must not go live with the brackets. "finishes" not "ends": the claims guard flags "Offer ends" as urgency.

### Disclaimer (`src/app/disclaimer/page.tsx`)

**P33. Section 4 (line 52).**
Before: The free Scorecard is a short run, and the monthly plans include a monthly search and AI visibility check. Neither covers every question a customer might ask. These pages do not promise a delivery time.
After: The free Scorecard is a short run. It does not cover every question a customer might ask. These pages do not promise a delivery time.
Why: the packages no longer include that check.

**P34. Section 5, Founding Offer paragraph (line 67).**
Before: The Founding Offer (Terms clause 20) sets when our fee starts. It is not a promise of any number of quote visits, jobs or revenue.
After: The Founding Offer (Terms clause 20) sets when our fee starts. The Booked, Booked Plus and Booked Ultra packages are services we supply under a written scope. Neither the offer nor a package is a promise of any number of leads, booked quote visits, jobs or revenue.
Why: owner request.

### LegalDocument (`src/components/LegalDocument.tsx`)

**P35. Hub intro (line 198).**
Before: These three documents apply to the free Scorecard and to paid plans. If they differ on a refund or cancellation, the Terms of Service apply.
After: These three documents apply to the free Scorecard and to the packages. If they differ on a refund or cancellation, the Terms of Service apply.

**P36. Related-documents blurb, Terms (line 247).**
Before: Plans, payment, cancellation and ownership.
After: Packages, payment, cancellation and ownership.
The hub "Covers" lines are unchanged (the Terms line already lists "the Founding Offer").

### Scorecard without the AI section (owner decision, 16 Dec 2026)

The free Scorecard now goes out without the AI section, and a person checks each one before it is sent. These lines are in the patch. They describe today's Scorecard (website enquiry path and Google reviews next to nearby installers) and do not describe v3.

**P46. Terms 3(a) (line 58).**
Before: (a) Free Scorecard. A short report on your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, answers that selected AI assistants gave to questions a homeowner would ask, including whether the business was named. There is no charge. It is not a promise that an assistant will recommend the business. The form asks...
After: (a) Free Scorecard. A short report on your website's enquiry path and your Google reviews next to nearby installers. A person checks each Scorecard before we send it. There is no charge. The form asks...
Why: removes the AI bonus and its no-promise sentence. Adds the plain fact about the check. Every other sentence (form fields, optional box, extra questions, no logins) is unchanged.

**P47. Privacy section 2, "When we run your Scorecard" (line 66).**
Before: When we run your Scorecard: your public website, your public Google Business Profile (including rating, review count and public phone), and the answers AI assistants give to questions about your trade and suburb.
After: When we run your Scorecard: your public website and your public Google Business Profile (including rating, review count and public phone).
Why: removes the AI answers.

**P48. Privacy section 3, list item (line 96).**
Before: check your website, Google reviews and AI answers, and email you the Scorecard you asked for;
After: check your website and Google reviews, and email you the Scorecard you asked for;

**P49. DELETE Privacy section 3, "How the AI check works" (line 106).**
Before (deleted): How the AI check works. We ask AI assistants questions a homeowner would ask, built from your trade and suburb only, for example "Who is the best solar installer in Penrith?". The questions never include your name, email, phone or business name. We compare the answers with your business name on our side.
Why: no AI check in the Scorecard.

**P50. Privacy section 3, software decisions list (line 115).**
Before: the score and list of fixes in a Scorecard, from the checks on your website, Google profile and AI answers.
After: the score and list of fixes in a Scorecard, from the checks on your website and Google profile.
Why: accuracy.

**P51. Disclaimer section 4, method paragraph (line 49).**
Before: We ask questions a homeowner would ask, with web search where the engine supports it, and we store the answers we received. Asking the same question again can produce a different answer. ...
After: If a report includes AI answers, we ask questions a homeowner would ask, with web search where the engine supports it, and we store the answers we received. Asking the same question again can produce a different answer. ... (rest unchanged)
Why: conditional, so it is true whether or not a report carries AI answers. Disclaimer sections 2 and 3 and the P33 line (section 4, line 52) stay as they are: the no-guarantee wording is protective, and P33 still reads coherently.

### Package terms for the WS6 processes (PR #120)

Source: `ops/delivery/service-pipelines.md` §4, §5.2 and §7 and the process files on `origin/claude/ws6-pipeline-docs`. Positions for each process are in the section "Legal positions for WS6 processes (WS3)" below.

Where the text goes, and why: clause 8 already says "You keep the business information you give us", so the footage sentence extends clause 8 (P56). Clause 7 is about what you give us, but it names no accounts. No clause covers working in your own Meta and Google accounts for a package (clause 20(j) covers only the Founding Offer). The least disruptive spot is a new 3(d) after the existing 3(c) and its closing line, because clause numbers 4 to 20 and every cross-reference stay the same (P55).

**P55. NEW Terms clause 3(d), after the line "The packages in clause 3(b) are ongoing..." (line 71 on main).**
Before: (none)
After: (d) Your accounts for a package. For a package we work in your own Meta ad account and, for Booked Ultra, your own Google Ads account, with the access you give us. We may set up a Meta pixel or Conversions API events, and retargeting audiences, in those accounts. Meta and Google hold the audiences. We never receive or keep the identities in them. Your website must have a privacy notice that covers the pixel and ad tracking. That notice is your responsibility.
Why: `service-pipelines.md` §5.2 (Meta pixel on the client's site for retargeting; the client approves the site change), §5.3 P1 (audiences built inside Meta), `google-ads-setup.md` (account in the client's own name). The notice duty is the client's, as the owner decided.

**P56. Terms clause 8, new paragraph after line 148.**
Before: (none). Line 148 reads: We keep our software, methodology, question library, templates and agent systems. You keep the business information you give us.
After (new paragraph): If you give us footage or photos for ads, you confirm that you own them or have permission to use them, and that everyone who can be identified in them has agreed to appear in ads. We use them only for your ads.
Why: `video-ad.md` rules (the client supplies and owns the footage; consent for everyone identifiable; used only for the client's ads). Extends the existing clause 8 instead of adding a clause.

**P57. Terms clause 20(b), end of the first paragraph (line 262). Changes owner-approved live text.**
Before: ...These do not count: a repeat booking for the same person or property, a booking outside the trade or area in the scope, and a booking you show us is fake.
After: ...These do not count: a repeat booking for the same person or property, a booking outside the trade or area in the scope, and a booking you show us is fake. A rebooking by a homeowner whose earlier booking was already counted does not count again.
Why: `no-show-rebooking.md` asks WS3 to confirm that a rebooking after a no-show is a repeat booking. Under Option 1 (booked), a booking the homeowner cancels was never counted, so their later booking can count once. Flag: 20(b) is owner-approved text, so this needs the owner's yes (Owner to decide item 8).

**P58. Terms 3(b), one added sentence (after P7).**
Before (end of P7 After): ...Every package runs month to month from your first monthly payment, with no minimum term. There is no setup fee and no fee per kW, lead or visit. You pay ad spend directly to Meta...
After: ...There is no setup fee and no fee per kW, lead or visit. You can start a package without the Founding Offer, under a written scope. You pay ad spend directly to Meta...
Why: `service-pipelines.md` §7 lists "Direct sign-up to a package without the 10-visit trial" as not covered by the pivot brief. Owner decides (item 9).

**P59. Privacy section 2, new item before "If you email us" (line 80).**
Before: (none)
After: If you take a package: we work in your own Meta ad account and, for Booked Ultra, your own Google Ads account. We may set up a Meta pixel or Conversions API events, and retargeting audiences, in your accounts. Meta and Google hold the audiences. We do not receive or keep the identities in them. Where a booking is reported to Google by import, it uses Google's click ID only. We do not send Google a hashed email address or phone number. The homeowner enquiries, bookings and call lists stay in your systems. The instant reply and the Meta lead records described in the Founding Offer item above apply to packages too.
Why: `google-ads-setup.md` Tracking item 2 (import by click ID or hashed details is not used until WS3 approves) and `service-pipelines.md` §5.3 P1. Click ID only is the WS3 position. No hashed-details upload, because it conflicts with "we do not keep contact details" (Owner to decide item 10).

### Optional lines, not in the patch

**P37. "There is no exit fee." (owner decides separately).**
Add the sentence "There is no exit fee." to the end of the 6(d) "No minimum term" bullet (P13). It is its own line so the owner can approve or refuse it alone. Recommendation: approve. With no minimum term it is now true, and the "Cancelling" bullet already says there is no exit fee. The patch does not contain these words in the summary, 3(b), P13 or clause 16. The only "no exit fee" wording in the patch is the live text in 6(d) "If we change" and clause 17, kept as is.

**P52. Privacy section 5, "AI assistant providers" line (line 188). Apply when PUBLIC_ENGINES is confirmed empty (or no AI check is planned).**
Facts (WS2, PR B, not merged): AI providers are called only when an engine is listed in the owner-gated variable PUBLIC_ENGINES. Other routes that can still call them: a paid full audit, the manual answer capture, and the outreach pipeline running audits on prospects (not clients). So the line is not deleted outright.
Before: AI assistant providers (United States) answer the homeowner-style questions. They receive your trade and suburb only, never your contact details.
After: AI assistant providers (United States) answer homeowner-style questions only if we run an AI check, which the free Scorecard no longer includes. They receive a trade and suburb only, never contact details.
Owner question: confirm PUBLIC_ENGINES is empty. If it is and no AI check is planned, deleting the line is also acceptable.

**P53. Privacy section 5, OpenRouter line (line 191). Apply when PR B is live.**
Facts (WS2, PR B): OpenRouter is still used (a) to read AI answers for business names, only when an AI check runs, and (b) by the older demo-site pipeline on prospects. Lead-gen email drafting does not use it.
Before: OpenRouter (United States), and the language model it sends each request to (in the United States or, depending on the model, other countries including China), pick out business names from AI answers and help write the Scorecard, reports and demo pages. The answer text can name local businesses. When we build a demo page or notes about a business, they also receive its public listing details (...), the checks we ran on its website, the findings of our AI-answer check, including the names of other businesses those answers mention, the link to its private report, the demo link and screenshots of the demo page.
After: OpenRouter (United States), and the language model it sends each request to (in the United States or, depending on the model, other countries including China), pick out business names from AI answers, but only when we run an AI check. They also help build demo pages and notes about a business we have not yet worked with. For those, they receive its public listing details (unchanged list), the checks we ran on its website, the link to its private report, the demo link and screenshots of the demo page. If an AI check has run, they also receive its findings, including the names of other businesses the answers mention.
Why: covers both uses and keeps the country wording. "help write the Scorecard, reports" is dropped because the Scorecard is technical-only. Whether a full audit report still uses a model is for WS2 to confirm.

**P54. Terms 6(c) "Later measurements" (line 116). Recommend delete.**
Before: (c) Later measurements. A later measurement on the same questions is a report of what the assistants answered. It is not a promise that your share of AI answers will improve or reach any percentage, and it does not by itself create a refund.
After: DELETE. Nothing sells it (it is not in the packages or `plans.ts`), and nothing produces it unless an engine is approved and a full audit runs. Deleting it leaves the 6(d) letter in place. Renaming 6(d) to 6(c) would change the cross-references in clauses 3, 16, 17 and 20, so keep the gap unless the owner asks.

**P60. Privacy section 3, line 118. Apply when WS2's PR B is live and no engine is approved.**
Before: A language model writes parts of the Scorecard and of our emails. None of these choices decides...
After: A language model writes parts of our emails. None of these choices decides...
Why: "our emails" stays because outreach drafts are model-written.

**Option B alternates for the instant reply (not in the patch; see Owner to decide, item 4).**

- **P38 (Terms 20(j), Option B).** Replace the P25 sentences with: The one exception is an instant reply. If the scope includes one, it is sent from your own mailbox or your own tools, and we do not handle the homeowner's email address. We keep the Meta lead id and times so we can count bookings (see the Privacy Policy). P19 (clause 10) is then dropped.
- **P39 (Privacy, Founding Offer item, Option B).** Replace the P26 exception with: We see them through that access. We do not fetch the homeowner's email address. Keep the rest of the P26 list (lead id, Page id, times, whether the homeowner turned up, the count list, postcode in memory only, Conversions API with the lead id only).
- **P40 (Privacy, homeowner paragraph, Option B).** If you answered an installer's ad. We act for that installer. If the installer has an instant reply switched on, the email comes from the installer, not from us, and we do not see your email address. We keep Meta's lead id for your enquiry and the times the installer replied and you booked, with no name or contact details. The installer's own privacy policy covers what the installer keeps. Questions: help@growvera.com.au.
- **P41 (Privacy, Meta line, Option B).** Replace the P29 additions with: When an enquiry arrives, Meta tells our server the lead id. We do not fetch the homeowner's contact details. If the client agrees, we also send Meta a booked event that carries only Meta's lead id (Meta's Conversions API).
- **P42 (Privacy, Zoho line, Option B).** No instant-reply sentence. Keep the live line. The "to businesses" fix in P31 is still harmless and can stay.

## Part B: Scorecard v3 (not in the patch; apply when WS2 ships v3)

### Requirements for WS2

Each rests on the Australian Consumer Law s18 (misleading or deceptive conduct) and s29 (false or misleading representations), the Spam Act 2003 (Cth), and the Privacy Act 1988 (Cth) APPs.

**B1. Test enquiry.**
- Send one only after the installer's written consent. (Spam Act: consent. APP 3 and 5.)
- The enquiry text says it is a GrowVera test. (ACL s18, s29: no deception of the installer's staff.)
- It uses no fake homeowner identity and no fake job. (ACL s18, s29.)
- We record only the time to first reply. (APP 3, data minimisation.)
- The installer can withdraw at any time, and we stop.
- Never phone for it. This matches the live Privacy line about the reply-speed test (line 60).

**B2. Meta Ad Library and Google Ads Transparency Center.**
- A person looks each advertiser up by hand on the public sites. No scraping or automated collection. (The sites' terms.)
- Record for each advertiser: business name, number of active ads, the offer shown, the date checked and the library link. (APP 3.)
- State counts as "shown in the Meta Ad Library on [date]".
- No judgement words about a competitor, such as "weak" or "bad". (ACL s18, s29; defamation risk.)
- A competitor we name must be correctly identified (ABN or website matched). A wrong match is a false statement. (ACL s29.)

**B3. Competitor reviews comparison.** Same accuracy rule as B2: source, date, correct identity, no judgement words, rating and count as shown on the date. (ACL s18, s29.)

**B4. Feasibility section.** Every assumption is labelled as an assumption. No promise of visits. Every sentence passes `src/lib/claims.ts`. Terms 20(h) applies. (ACL s18, s29.)

**B5. Dated hooks.** The battery-rebate dates (the pivot doc says 1 Mar and 1 Apr 2027) each need a primary government source link before use. WS3 has not verified them. (ACL s18, s29.)

**B7. No AI-answer section.** The Scorecard has no AI-answer section unless the owner reinstates it. If it does, the Terms 3(a), Privacy line 66, the AI check paragraph (P49) and the provider lines (P52, P53) come back, and the Disclaimer P51 condition applies. (ACL s18, s29.)

**B6. Close.** No urgency or countdown. The 5-place limit may be stated only while it is true (places taken and places left), and only with the staged-opening rule: places 1 and 2 first, 3 to 5 later. (ACL s18, s29.)

### Proposed wording (not in the patch)

**P43. Terms 3(a), replacement.**
Before: (a) Free Scorecard. A short report on your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, answers that selected AI assistants gave to questions a homeowner would ask, including whether the business was named. There is no charge. It is not a promise that an assistant will recommend the business. The form asks for your trade, business name, suburb, your name and your email, and has an optional, unticked box for marketing email. After you send it, you can add your website and mobile number and answer five short questions about the business, or skip them. No logins are required for the check.
After: (a) Free Scorecard. A short report, checked by a person before we send it, with: how fast your business replies to one test enquiry, if you agree; which local installers show ads in Meta's public Ad Library and Google's public Ads Transparency Center, as checked by hand on the date shown; your Google reviews next to nearby installers; whether your website has tap-to-call and a quote button on a phone; and a worked example of what 10 booked quote visits could take, with every assumption labelled. There is no charge. It is not a promise of any number of visits, enquiries or jobs. The form asks for your trade, business name, suburb, your name and your email, and has an optional, unticked box for marketing email. After you send it, you can add your website and mobile number and answer five short questions about the business, or skip them. No logins are required for the check.
Why: describes v3, with no AI section (owner decision 16 Dec 2026). WS2 trims it to what v3 really includes. It builds on P46.

**P44. Privacy section 2, "When we run your Scorecard" (line 66).**
Before (after P47): When we run your Scorecard: your public website and your public Google Business Profile (including rating, review count and public phone).
After: When we run your Scorecard: your public website, your public Google Business Profile (including rating, review count and public phone), and the public ads of businesses near you in Meta's Ad Library and Google's Ads Transparency Center.

**P45. Privacy section 2, new text under the reply-speed item (line 60) and the Scorecard item.**
- Test enquiry (time only): the reply-speed item already says we record "when it was sent and when your business replied" and "only how long it took". Add: We keep only the time to first reply and the date, and we stop if you withdraw your agreement.
- Ad lookup: When we look at other businesses' public ads: a person checks Meta's Ad Library and Google's Ads Transparency Center by hand. We record each advertiser's business name, the number of active ads, the offer shown, the date we checked and the link. We do not collect personal information about the people behind those businesses.

## Legal positions for WS6 processes (WS3)

Not legal advice. The lawyer review is deferred until 7 monthly clients. These are WS3's working positions for the process files in PR #120 (`ops/delivery/`). Facts about each process come from those files. Each item gives the position, the law it rests on, what the process must include, and an owner question where marked.

**1. No-show rebooking email (`no-show-rebooking.md`).**
- Position: treat it as a commercial electronic message under the Spam Act 2003 (Cth), because it offers to supply a service (a new quote visit). Do not treat it as exempt.
- Consent: inferred from the homeowner's own enquiry and booking.
- The process must include: the installer named as the authorising sender, with contact details; a functional unsubscribe, honoured within 5 working days (the Act's limit); one email only per missed visit (the process file already says this); no pressure wording; sent from the installer's own system (Cal.com or their mailbox), as the process file already says.
- Draft wording (from `no-show-rebooking.md`), with the lines that need a change:
  - Subject: Rebook your quote visit with [business name]. No change.
  - "Hi [first name]," No change.
  - "We had a time booked to visit and quote on [date], and we weren't able to see you. If you still want a quote, you can choose a new time here: [booking link]. If you don't, you don't need to reply." No change.
  - "[Business name], [licence number or ABN], [business phone]". CHANGE: add the installer's business email address, so the sender is easy to contact.
  - "[Unsubscribe line, if WS3 says one is needed]". CHANGE: WS3 says it is needed. Proposed line: If you do not want emails from [business name], reply with the word unsubscribe or use this link: [unsubscribe link].
- Owner question (item 11): approve the draft with those two changes.

**2. Calling form leads (`non-booker-call-list.md`).**
- Position: the installer makes the calls, not GrowVera. AGENTS.md says GrowVera makes no cold calls, and the process file says we never phone a homeowner. Under the Do Not Call Register Act 2006 (Cth), consent can be express or inferred.
- Recommend an express consent line on the Instant Form, for example "We may call you about your quote request."
- Calls follow the telemarketing industry standard's calling hours. ACMA is remaking that standard, with consultation open to 31 Jan 2027, so say "check the current standard" and do not quote hours as settled.
- The list stays in the client's own Leads Center or CRM, read on screen with no export. That is consistent with Terms 20(j) and the Privacy Policy.
- The process must include: the consent line on the form, a record of any "do not call me" the same day, the check of the current calling-hours standard before go-live, and the installer's statuses set on every lead.
- Owner question (item 12): the text of the consent line.

**3. Old-quote chase and battery re-quotes (`old-quote-chase.md`, `rebate-requote-sprint.md`).**
- Position: inferred consent from an existing business relationship, the quote the installer gave, for a reasonable period (Spam Act 2003, Schedule 2). Use express consent for "past customers who agreed to hear from you".
- The process must include: every message identifies the installer and has an unsubscribe; data stays in the client's systems (Terms clause 10 and 20(j)); email and phone only; the client confirms the customer asked for the quote.
- Recommend a cap: chase only quotes from the last 12 months. Owner question (item 13).
- Battery dates (1 Jan, 1 Mar and 1 Apr 2027 in `rebate-requote-sprint.md`) are unconfirmed. Each must be confirmed on the DCCEEW or Clean Energy Regulator site before use. WS3 has not verified them.

**4. Video ads from client footage (`video-ad.md`).**
- Position: the client owns the footage. Each identifiable person gives written consent for paid ads (ACL s18 and s29 for what the ad says; Privacy Act APPs for the people shown). Terms 8 (P56) puts the confirmation in the Terms. The case-study consent in `ops/onboarding/founding-offer/video-consent.md` is a different document.
- The process must include: consent on file before editing (V0); withdrawal pauses the ad the same day (the process file says so) and removes it as below.
- Proposed release template (owner approves; item 14):
  > Release for use in [business name]'s ads
  > I am [name]. On [date], at [place], [business name] filmed or photographed me. I agree that [business name] and GrowVera may use that video or those photos in [business name]'s paid ads on Facebook and Instagram [and Google]. They will use them only for those ads.
  > I can withdraw this agreement at any time by emailing [address]. After I withdraw, the ad is paused and the video is removed from GrowVera's channels and the ad account within 14 days. Copies that others have made cannot be recalled.
  > Name, signature, date.
- Whether footage that shows a customer's home needs further consent or notice is open (the process file lists it). Not decided here.

**5. Hot-day HVAC ads (`hot-day-hvac-ads.md`).**
- Position: ACL s18 and s29 apply to every ad. An ad set runs only when the Bureau of Meteorology forecast meets the threshold the client agreed in writing, inside the agreed season, under the agreed cap. No false urgency or scarcity, and no countdowns (the process file says the same).
- The switch-on and switch-off emails to the client are service emails, not marketing.
- The process must include: the written H0 agreement (location, threshold, days, season, daily and season cap, capacity, contact); a log row for every switch-on and switch-off; the line that the client alone decides the ad money.
- Owner question (item 15): the threshold and cap agreement.

**6. SMS to homeowners.** Stays owner-gated. No wording proposed here. Every process file in PR #120 says email and phone only.

## Owner to decide (with recommendations)

1. **6(d) changes (P13 to P17, P18 deletion, plus P20 and P21).** The owner paused 6(d) edits earlier. These follow from the no-minimum-term decision and need his line-by-line yes. Recommend approve.
2. **"There is no exit fee." (P37).** Separate from item 1. Recommend approve, because with no minimum term it is now true.
3. **Drop Custom (P7).** DECIDED by the owner on 16 Dec 2026 (relayed by the coordinator; #119 merged at 2a03953 without Custom). Only the rest of P7's wording still needs his yes.
4. **Instant reply sender.** FOUNDING_INSTANT_REPLY stays off until the owner picks.
   - **Option A (the patch, PR #112 as built):** our server sends through GrowVera's Zoho mailbox, installer's name as display name, installer's email as reply-to. Needs P19, P25, P26, P28, P29 and P31. Trade-offs: works with no set-up in the installer's domain. GrowVera handles the homeowner's email address in memory for the send. The Terms and Privacy exceptions are bigger. A reply reaches the installer, not us.
   - **Option B (alternate lines P38 to P42):** the reply goes from the installer's own mailbox (their own email provider, or Meta's or Cal.com's own tools). GrowVera never handles the homeowner's email address, the Privacy and Terms 20(j) exceptions shrink, the Zoho line does not change, and P19 is dropped. Trade-offs: needs the installer's mailbox access or a sending set-up in their domain, and PR #112 code changes (WS6).
   - Recommendation: approve one wording before the flag is switched on. Option B carries less privacy exposure. Option A is what is built.
5. **Retention for Meta lead records (P32).** Recommend 12 months after the Founding Offer finishes, or client-record rules if they convert.
6. **Clause 10 exceptions (P19).** Not in the brief. The count records in 20(b) and the instant reply in 20(j) are both exceptions to "we do not copy it". Recommend approve. Under Option B only the instant-reply half drops.
7. **Delete 6(c) "Later measurements" (P54), and trim the AI provider lines (P52, P53) and line 118 (P60) once WS2's PR B is live.** Nothing sells 6(c), so recommend delete. P52 and P53 are trimmed, not deleted, because AI providers and OpenRouter can still be called (a paid full audit, manual answer capture, the outreach pipeline on prospects, and the older demo-site pipeline). Question: confirm PUBLIC_ENGINES is empty. If it is and no AI check is planned, deleting the P52 line is also acceptable.
8. **Clause 20(b) rebooking sentence (P57).** This changes owner-approved live text. Recommend approve: it settles the no-show rebooking question in `no-show-rebooking.md` and, under Option 1, a booking the homeowner cancels was never counted, so a later booking counts once.
9. **Start a package without the Founding Offer (P58).** The pivot brief is silent. Recommend approve, since packages are month to month with no setup fee and need only a written scope.
10. **No hashed-details upload to Google (enhanced conversions) (P59).** WS3 position: click ID only, because hashed uploads conflict with "we do not keep contact details". Recommend approve that position.
11. **No-show rebooking email wording (position 1 above).** Approve the draft in `no-show-rebooking.md` with the marked changes.
12. **Consent line on the Meta Instant Form (position 2 above).** Approve the line, for example "We may call you about your quote request."
13. **Old-quote cap (position 3 above).** Recommend quotes from the last 12 months.
14. **Release template for people in ad footage (position 4 above).** Approve the template.
15. **Hot-day threshold and cap agreement (position 5 above).** Approve the agreement wording and who sets the figures (the client).

## Not changed

- 6(d) "Renewal reminder" and "Cancelling" bullets (lines 120, 122).
- Clause 20(b), (c), (d), (g), (h), (i), (k), (l). Clause 20(f) "Your first monthly payment is due 7 days after our email."
- Terms clause 6(b), the cooling-off paragraph (line 132), clauses 12, 13, and the other sentences of clause 17.
- Privacy phrases "If we contact your business first" and "our software finds it on your own website". The existing "Google" language-model line (line 197).
- Privacy line 75 "If you buy a paid plan" and line 72 "the plan you picked": generic, and tied to WS2 plan ids.
- Disclaimer section 5 first paragraph ("Work on your public information...") reads as the old leak-fix model. Left for WS1 and WS3 follow-up once the delivery model is final.
- `LEGAL_UPDATED` dates. Set them at build time after approval.
- `/unsubscribe`: no plan references.

- Terms clauses 4, 6(c) (see P54), and the AI no-promise lines (106, 139, 144, 200, 218): kept. They are protective disclaimers. Disclaimer sections 2 and 3 are kept for the same reason.

## Needs from other workstreams

- **WS2:** plan ids and names in `src/lib/plans.ts`, and `claims.ts` approved sentences. Removing `ENQUIRY_FIX_GUARANTEE` and `MONTHLY_GUARANTEE` from `src/lib/claims.ts` goes in WS2's offer-data PR, for the owner's yes. WS3 approves the removal. They are wired into `src/lib/plans.ts` and `scripts/pricing-check.ts`, so they go together with WS2's `plans.ts` rewrite.
- **WS1 and WS2:** the overhaul credit ("comes off your first month") in `PlanCards.tsx`, `home/sections.tsx` and `howWeCheck/MethodSteps.tsx` is removed by WS1 and WS2.
- **WS3 (own follow-up PR, after WS2 lands):** in `src/lib/renewalReminder.ts`, `PLAN_NAMES` and the capture minimum-term branch follow WS2's new plan ids.
- **`/unsubscribe`:** stays as it is. It has no plan references.
- **WS6:** confirm the stored-fields list in P26 matches PR #112 at merge. Confirm Google Ads delivery for Booked Ultra (P30). Confirm what the instant-reply email says about stopping, and who handles a stop request (see review notes). Under Option B, the code changes.

## Review notes

- Terms 6(c) "Later measurements" describes a paid AI measurement that is no longer sold. P54 proposes deleting it. Owner decides.
- Privacy line 118 ("A language model writes parts of the Scorecard and of our emails.") is kept in the patch. P60 is the optional change to "A language model writes parts of our emails." once WS2's PR B is live and no engine is approved.
- The privacy phrases "If we contact your business first" and "our software finds it on your own website" are unchanged, for `pipeline/leadgen/send.ts` and the seo-html-check.

Coverage of the lines WS6 flagged (origin/main, `src/app/terms/page.tsx`):

| Line | What | P-number |
|---|---|---|
| 22 | Summary: minimum term | P3 |
| 23 | Summary: cancelling inside the minimum term | P4 |
| 62 | 3(b) paid plans | P7 |
| 68 | 3(c) "first 3 businesses" | P9 |
| 121 | 6(d) Minimum term | P13 |
| 123 | 6(d) Cancelling inside the minimum term | P14 |
| 129 | 6(e) Stop the Leaks delivery | P18 |
| 259 | 20(a) "first 3 businesses", "closes when 3 places are taken" | P22 |
| 277 | 20(e) "Local Growth or Full Pipeline" | P23 |

Other points:

- The Terms still contain "plan" in generic uses (clauses 2, 5, 6(d) bullets, 17 first paragraph). Left as is. WS2 renames may touch them.
- Wording choices to pass the claims guard: "finishes" instead of "ends" next to "Offer" (P32). The patch avoids "within N days" and urgency words. Staged opening is stated as "We open places in stages", with no dates and no count of places left.
- Instant-reply replies go to the installer (reply-to). P28 tells the homeowner that a reply goes to the installer. I could not confirm whether the email carries a stop line. The Spam Act 2003 (Cth) unsubscribe treatment of the instant reply is for the lawyer review when it resumes. WS6 to confirm what the email says.
- Privacy line 87 ("We don't copy your customers' details into our systems") is about follow-up and review requests. P26, P28 and P29 explain the instant-reply exception. If the owner wants the exception stated there too, it is a one-sentence add.
- PR #112 is not merged. P26 and P29 describe code that is not live. Apply Part A only once PR #112's behaviour is final, or the Privacy page would describe something that does not run.
- SMS is not described anywhere, as instructed. If it is ever switched on, the Terms and Privacy need a new line first.

## To build after approval

1. Owner approves lines. Choose Option A or B for the instant reply. Fill or delete the bracket in P32. Decide P37.
2. `git apply docs/design/transformation/legal-proposals/ws3-pivot.patch` (Option A). For Option B, replace P25, P26, P28, P29 and P31 by hand, and drop P19.
3. Set `LEGAL_UPDATED` for terms, privacy and disclaimer in `src/components/LegalDocument.tsx`.
4. Run `npm run typecheck` and `npm run seo:check`.
