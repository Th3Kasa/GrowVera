# Google Business Profile: a client installer's profile

> **GrowVera has no profile of its own** (owner decision, 11 Dec 2026). All GrowVera's work is by phone and video. Google's guidelines (support.google.com/business/answer/3038177, read 11 Dec 2026) allow a profile only for a business that customers visit, or that travels to its customers.

This runbook is the procedure for an **installer client's** profile. It is part of these plans (`src/lib/plans.ts`):

- **7-Day Enquiry Fix:** the one-time clean-up (section 3).
- **Local Growth & Reviews** and **Multi-Crew Pipeline:** four profile updates a month (section 4), plus review requests after each install, with reply drafts (section 5).

Write nothing in a profile, post or reply that the client has not told us is true. That covers results, years in business, certifications, brands, warranties, prices and "best", "number 1" or "cheapest" claims. Nothing in this runbook is a promise of rankings, calls or reviews. Google's menu names change, so follow what the screen says, and check the current policy pages before acting on anything below.

## 1. Access: manager, never the password

- The client stays the **owner**. They add GrowVera as a **manager**: in their profile, Business Profile settings → Managers (or People and access) → Add, entering our Google account.
- Never ask for, accept or store the client's Google password or a login code. If they offer one, decline and send them the manager steps.
- One GrowVera Google account holds client access. Write down which clients it manages. When an engagement ends, the client removes us (Terms: "When the work ends, you remove our access"). Remind them, and confirm it is gone.

## 2. Eligibility: a service-area business

Installers travel to their customers, so the profile is a **service-area business**:

- The street address is **hidden**. The address the client gives Google for verification stays private.
- Service areas are the real suburbs and regions the crews actually travel to, taken from the client, not a wide list chosen for search.
- If the business also has a showroom that customers visit during staffed hours, the client decides whether to show that address. Google's guidelines set the rules; read them first.
- If the client has no profile yet, they create it and complete Google's verification themselves (Google chooses the method). We never verify a profile on their behalf, and we never use a third-party verification service.

## 3. One-time clean-up (7-Day Enquiry Fix)

Work through the profile with the client's facts in hand:

1. **Name:** exactly the name the business trades under, as on its signage, invoices and website. No suburbs, services or slogans added.
2. **Categories:** the most accurate primary category for the trade (for example a solar or air-conditioning category that Google offers). Add secondary categories only for real lines of work.
3. **Service areas:** as in section 2.
4. **Phone:** the number the business actually answers, the same as on the website.
5. **Website:** the client's website, with the tag in section 7.
6. **Hours:** when the phone is answered.
7. **Description:** one plain paragraph in the client's words: what they install and where. No keyword lists, no claims the client cannot back up.
8. **Services and products:** only what the client sells, in their words.
9. **Photos:** the client's own real work, crews and vehicles, with their permission to use them. Never stock or AI-generated images presented as their work.
10. **Questions and suggested edits:** clear Google's pending suggestions. Accept only the ones the client confirms are true.

Record what changed and the date in the client's work notes. Get the client's OK before publishing changes to the name, categories, areas or description.

## 4. Four updates a month (Local Growth and Multi-Crew)

Each month:

- **Four updates**, spread across the month. Each is a short post or an accurate profile update: a recent install the client has approved (photos, suburb only, no customer names or street addresses), a seasonal service, an offer the client actually runs (with its real terms), or updated hours or services.
- Draft them, send them to the client, and publish only what they approve.
- Read new questions, reviews and Google's suggested edits. Flag anything that needs the client.
- Check that the name, phone, website and hours still match the website (section 6).

## 5. Review requests and replies

Google's policy on fake engagement and Australian Consumer Law (s18, misleading conduct) both apply. The ACCC publishes guidance on online reviews. Read the current versions before changing this process.

**Who is asked:** every customer after each install, in the same way. No choosing only the happy ones (review gating), and no pre-screening question ("Were you happy? If yes, review us").

**How:** a plain message with the client's review link, sent by the client or from the client's own email or SMS tool, inside the client's systems (Terms: customer data stays in systems the client owns; we never copy customer lists into ours). We draft the message; the client sends it or approves its automation.

**Never:**

- offer anything for a review: money, discounts, gifts, prize draws, free servicing;
- write a review, or have staff, family, friends or contractors write one;
- buy, swap or trade reviews;
- ask customers to change or remove a review in return for anything.

**Replies:** we draft a reply to each review, and the client approves it before it is posted. Replies are brief, polite and factual. They never reveal a customer's details, never argue, and never offer anything in exchange for changing the review. For a review that may break Google's policy, the client decides whether to report it through Google's own process.

## 6. Same name, address and phone everywhere

The business name, phone number, website and (where shown) address must match across the profile, the website, the client's other listings and their invoices. If they differ, tell the client which one is right and fix the others with their OK. The hidden service-area address is never published anywhere new.

## 7. Measuring it

- **The profile's own numbers:** the profile's performance view in Google (searches, views, calls, website clicks, direction requests, as Google shows them). Record them monthly in the client's report, as Google reports them, with the date range.
- **A tagged website link:** set the profile's website link to the client's site with
  `?utm_source=google&utm_medium=organic&utm_campaign=gbp`
  so the client's own website analytics can show visits and enquiries that came from the profile. Note: GrowVera's `src/lib/attribution.ts` records these tags only for visits to **growvera.com.au**. It does not run on a client's website. If we built or manage the client's enquiry form, make sure the form keeps the tags with each enquiry; otherwise report only what the client's own analytics shows.
- Report numbers as they are. Do not describe a change as caused by our work unless the client's data shows it.

## Done when (each client)

- [ ] GrowVera is a manager on the profile; the client is the owner; no password was shared.
- [ ] The profile is a service-area business, address hidden, with real service areas.
- [ ] Name, categories, phone, website, hours and description are accurate and approved by the client.
- [ ] The website link carries the tag in section 7.
- [ ] The review request process is set up in the client's own tools, asks every customer, and offers no incentive.
- [ ] (Monthly plans) This month's four updates were approved and published, and the performance numbers were recorded.
- [ ] When the engagement ends, the client has removed GrowVera's access.
