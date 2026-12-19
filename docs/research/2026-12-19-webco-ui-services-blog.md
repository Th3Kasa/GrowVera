# Webco: services, industry pages, blog and UI

Date: 19 Dec 2026. Six read-only agents went through webco.au page by page on 18 and 19 Dec 2026. This note covers what GrowVera can reuse. It follows `docs/research/2026-12-17-webco-structure.md`, which covered the site map and where Webco shows prices.

Webco's structure and layout are fine to learn from. Its text, logo, images and claims are not ours to copy. The video the owner linked ("How to Clone a Website with 1 Prompt Using Claude") gave us only its title: no transcript or description loaded. We take the layout idea and nothing else.

## Navigation

| Webco menu | Webco URL | GrowVera equivalent |
|---|---|---|
| Lead Generation | /our-solutions/heating-cooling-lead-generation/ | Lead Generation System |
| Google Ads | /our-solutions/google-ads-ppc-management-australia/ | Google & Meta Ads |
| AI Marketing Automation | /our-solutions/ai-marketing-automation/ | AI Follow-up & CRM |
| SEO | /our-solutions/hvac-seo-services-australia/ | SEO & AEO & GEO |
| Website Design | /our-solutions/website-design/ | Website & Landing Pages |
| Job Booking System | /job-booking-system/ | Job Booking System |
| Who We Help (per trade) | /who-we-help/... | Who We Service: Solar & Battery, HVAC |
| Company | About, Contact | About |
| Resources | /blog/ | Blogs |

Webco also runs a chat widget in the bottom right. GrowVera won't have one (owner, 19 Dec 2026).

## Service pages

Every Webco service page uses the same order: a hero with an outcome headline, a problem section, a deliverables grid of about 8 items, a 4-step process, an FAQ of 9 to 15 questions, and a closing call to action. Notes per page:

- Lead Generation is a bundle page. It says Webco doesn't sell the parts separately and walks through four steps: ads and search bring the lead in, a booking page catches it, AI answers the phone, and the CRM follows up (seasonal re-engagement, stalled quotes).
- Google Ads leads with cost per booked job instead of cost per click. Its 8 deliverables: account audit; separate Search, Local Services, Meta and Display structures; negative keyword lists; weather-triggered bidding; postcode targeting; call and offline conversion tracking; ad scheduling; weekly cost-per-booked-job reports. Its process is Audit, Build, Optimise, Scale. It shows price tiers, which we won't.
- AI Marketing Automation lists AI voice, AI SMS, follow-up workflows, pipeline views and revenue attribution. It names no CRM product.
- SEO lists a Google Business Profile rebuild, suburb pages, technical SEO and schema, citations, a content cluster, review requests, monthly reports and structuring content for AI Overviews and ChatGPT. It runs a 90-day process and breaks the first 30 days into weeks.
- Website Design covers a conversion-focused build, SEO from launch, a CRM connection, and GA4, Search Console and call tracking. It shows prices.
- Job Booking System bundles a website, a phone number, an AI receptionist, missed-call text-back, online booking, quote follow-up, reactivation, review requests, an app, a scoreboard and seasonal reminders, with a 3-step process. It shows a monthly price, a setup fee and a 3-month minimum.

## Industry pages (Who We Help)

Each trade page runs in this order:

1. Hero: outcome H1, two buttons, tick bullets
2. Stat strip
3. "Why [trade] isn't generic", in 3 or 4 cards
4. Channel or service cards
5. Cost table
6. "What's inside" list
7. Case study
8. 4-phase process
9. Testimonials
10. Agency checklist ("what to ask an agency")
11. FAQ
12. "Ready to..." band

The writing is direct and puts numbers first. It argues against the usual agency line and uses trade words (BOM, ducted, split system, ARC and AIRAH licences) and seasonal timing.

GrowVera can use 1, 3, 4, 6, 8, 10, 11 and 12 today. The stat strip works only with sourced figures (for example Clean Energy Regulator data). The case study and testimonials wait for real clients. The cost table would show prices, so it stays off.

## Blog

Webco's post template:

- an H1
- a "Quick answer" box
- H2 sections with numbered H3s
- comparison tables
- a call-to-action box mid-article
- a "Frequently Asked Questions" section with H3 questions
- a closing contact form

Titles follow a few patterns: "[Trade] [topic] Australia 2026", cost questions, "X vs Y", "[Service] for HVAC: [benefit]" and "N elements of...". Posts run from 1,000 to 4,300 words. Schema is BlogPosting, FAQPage and BreadcrumbList.

Weak spots we can beat:

- No author: the schema says "admin".
- Statistics with no source.
- Duplicate topics and slugs filed in the wrong place.
- Titles that don't match the H1.
- Garbled characters and missing alt text.
- One off-topic PHP post.
- No solar or battery posts at all.

GrowVera's guide template (`src/app/research/_guide/Guide.tsx`) already has a short-answer box, a contents list, tables, an FAQ, a named author with an update date, and dated sources. Eight approved guides use it. What it lacks next to Webco is a hero image and a call-to-action box in the middle of the article.

Topics Webco doesn't cover and GrowVera can:

- what a solar or battery lead costs
- buying leads against building your own enquiry flow
- call answering and missed-call text-back for solar installers
- following up solar quotes
- Facebook ads for batteries
- what a solar website needs
- Google Ads for solar
- search terms for ducted air conditioning
- rebate guides
- benchmarks, each with a named author, a date and a source

## What we don't copy

- Guarantees ("No performance, no payment", 30-day money back) and time promises (7, 14 or 30 days, "60 seconds")
- Outcome figures (30 to 40% more jobs and similar), case figures (MGA Cooling, Sun Plan Energy) and unsourced totals (400+ businesses, $25M)
- Webco's Do Not Call consent wording, which is a compliance risk
- Template leftover pages
- The chat widget
- Any Webco text, logo or image
