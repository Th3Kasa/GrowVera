# WS3 research: ACCC subscriptions and unfair terms; Privacy Act reforms

Checked 12 Dec 2026 (AEDT) by the WS3 session. Method: last30days v4.10.0 (window 12 Nov to 12 Dec 2026; evidence for the ACCC question was thin: 6 items, none on point), then web search. accc.gov.au and oaic.gov.au were not read in full; items below rest on law-firm and news summaries unless marked. Not legal advice.

## Q3. ACCC: automatic renewal, cancellation and unfair contract terms (services)

| Finding | Source | Confidence |
|---|---|---|
| ACCC 2026-27 priorities include harmful cancellation practices: **automatic renewals, early termination fees and non-cancellation clauses**, plus subscription traps and dark patterns. | [Norton Rose Fulbright, Mar 2026](https://www.nortonrosefulbright.com/en/insights/publications/2026/03/accc-confirms-2026-27-compliance-and-enforcement-priorities) | High (matches the report) |
| **eHarmony**: Federal Court ([2026] FCA 1208, ACCC release 25 Aug 2026) found misleading conduct on subscription pricing, renewal and cancellation. The basis was misleading conduct (ACL s18/29), not unfair terms. ACCC chair: "You can't bury an automatic renewal in fine print and then rely on the contract." | [Kirsten Groth blog](https://kirstenegroth.blog/2026/08/29/subscription-traps-and-misleading-pricing-eharmony/), [news24](https://www.news24.com.au/latest/accc-sets-sights-on-predatory-free-trial-traps/news-story/862475dff809d6ce80a09e5034b144c3?nk=fc4cc3a9137343a3e2274cd799470be4-1789476625) | Medium (secondary) |
| ACCC v **Amazon** (Prime terms allowing negative mid-contract changes) and ACCC v **Miyagi Pty Ltd** are unfair-terms cases still before the court. No judgment found in the window. | [Allied Legal](https://www.alliedlegal.com.au/blog/accc-amazon-unfair-contract-terms) | Medium |
| **New law:** unfair trading practices legislation passed **July 2026**, commencing **1 Jul 2027**; covers dark patterns, subscription contracts and drip pricing. Not reported in the 13 Dec report. | [cancelflow.dev](https://cancelflow.dev/blog/australia-unfair-trading-practices-act-2026), [Legal123](https://legal123.com.au/subscription-terms-and-conditions-australia/) | Medium: confirm the Act's name and its subscription rules (reminders, easy cancel) on legislation.gov.au before relying on details |
| No new ACCC subscription or unfair-terms action found dated 13 Nov to 12 Dec 2026. | Search, 12 Dec | Medium |

**What this changed in the build:** the Terms now state auto-renewal in clause 3(b), promise a reminder at least 7 days before each monthly charge (built: `src/lib/renewalReminder.ts`), let cancellation take effect at the end of the paid month with no exit fee, waive the rest of the minimum term on GrowVera's breach, on a detrimental change, or when GrowVera ends the engagement, and stop detrimental changes applying during a minimum term without written agreement (clauses 6(d), 16, 17). The remaining-minimum-term payment on a client's ordinary early cancellation is kept (WS2 decision) and is a question in the legal-check pack.

## Q4. Privacy Act tranche 2

| Finding | Source | Confidence |
|---|---|---|
| Tranche 2 is still an **exposure draft**: Privacy Amendment (Personal Data Protection) Bill 2026, released 31 Aug 2026, submissions closed 18 Sep 2026. As of 16 Oct 2026 the Attorney-General's Department said it had **not been introduced**; government aims to introduce it "before the end of 2026". No report of introduction found up to 12 Dec 2026. | [McCullough Robertson, 31 Aug 2026](https://mccullough.com.au/2026/08/31/privacy-act-reforms-tranche-2-proposals/), [Gadens](https://www.gadens.com/insights/tranche-2-privacy-reforms-key-changes), [Rulesmate](https://rulesmate.com.au/insights/privacy-act-second-tranche-reforms-2026-outlook) | Medium: check aph.gov.au bills before the lawyer meeting; Parliament's last sitting week of 2026 may have passed it in |
| **Tranche 1 ADM transparency is now in force (10 Dec 2026):** APP 1.7-1.9 require an APP entity's privacy policy to say when a computer program uses personal information to make, or substantially help make, decisions that could reasonably be expected to significantly affect individuals, with the kinds of information and decisions. OAIC APP 1 Guidelines v2 (Sept 2026) read this broadly. | [OAIC APP 1 guidelines](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information), [Allens, Oct 2026](https://www.allens.com.au/insights-news/insights/2026/10/mandatory-automated-decision-making-disclosure-requirements-are-coming-key-takeaways-from-the-oaic-guidance/), [DLA Piper, Oct 2026](https://privacymatters.dlapiper.com/2026/10/australia-to-disclose-or-not-to-disclose-preparing-to-meet-the-new-adm-disclosure-requirements/) | High |
| Small-business exemption (turnover A$3m or less) unchanged in law; its removal is still a proposal. | Same sources | High |

**What this changed in the build:** the existing "Decisions our software makes" paragraph (PR #52) already covers APP 1.7-1.9 in substance; the rewrite keeps it and adds the automatic send after Basem's approval of the first 3 emails. Whether GrowVera is an APP entity at all (small business, or "trading in personal information" under s6D(4)(c)-(d) because the collector gathers addresses) is a pack question: the policy follows the APPs either way.

## Changed since the 13 Dec 2026 report

- **New:** unfair trading practices law passed Jul 2026, commencing 1 Jul 2027 (subscriptions, dark patterns). Terms built now should already meet it; confirm with the lawyer.
- **New:** APP 1.7-1.9 ADM disclosure commenced 10 Dec 2026 (the report did not mention it).
- **Confirmed:** tranche 2 not law; no bill introduced as far as could be found.
