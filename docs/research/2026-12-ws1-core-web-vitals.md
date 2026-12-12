# WS1 research: Core Web Vitals thresholds and tooling changes

Checked: 12 Dec 2026

## Method

- last30days engine (v4.10.0), window 12 Nov to 12 Dec 2026, sources: Reddit, YouTube, Hacker News, Podcasts, Polymarket, GitHub, Digg, arXiv, Techmeme, News RSS. Returned 24 items (Reddit 14, HN 6, YouTube 4). GitHub and arXiv were rate-limited, so repo activity was checked by hand below.
- Web checks of primary sources: web.dev metric pages, the web.dev blog, CrUX release notes, Lighthouse GitHub releases, Chromium metric changelogs. Dates verified on each page.
- Community result: no thread or video in the window reports a threshold change or a new Core Web Vital. Discussion was about lab vs field gaps (Lighthouse 100 but Search Console failing).

## Current thresholds (75th percentile of page loads, mobile and desktop separately)

| Metric | Good | Poor | Source |
|---|---|---|---|
| LCP | 2.5 s or less | over 4.0 s | https://web.dev/articles/lcp |
| INP | 200 ms or less | over 500 ms | https://web.dev/articles/inp |
| CLS | 0.1 or less | over 0.25 | https://web.dev/articles/cls |

Overview page (last updated 31 Oct 2024): https://web.dev/articles/vitals . It says stable metrics change at most once a year, announced in advance.

## Anything changed in the window (12 Nov to 12 Dec 2026)

No threshold changed and no new Core Web Vital was added. What did move:

- CrUX: the October 2026 dataset (released 11 Nov) added soft-navigation FCP and navigation-type data to the CrUX API; the November 2026 dataset (released 8 Dec) added the same to BigQuery. No threshold change. https://developer.chrome.com/docs/crux/release-notes.md.txt
- Context, just before the window (13 Oct 2026): experimental soft-navigation versions of LCP, INP and CLS in CrUX, for single-page apps. Stable scores unchanged; graduation targeted for May 2027, after which Search Console switches to the new data. https://web.dev/blog/crux-experimental-soft-navs/
- Lighthouse v13.7.0 (2 Dec) and v13.8.0 (9 Dec): Lantern and simulated-LCP accuracy fixes, faster load and idle waits. No scoring weights or metric definitions changed. https://github.com/GoogleChrome/lighthouse/releases
- Chromium metric changelogs list recent LCP (Chrome 151, 153) and INP (Chrome 147 to 150) bug fixes, but give no dates. These Chrome versions are older than the Chromium 158 installed here, so they are probably from before the window. https://chromium.googlesource.com/chromium/src/+/main/docs/speed/metrics_changelog/README.md
- PageSpeed Insights: no announced change found.
- Ignore blog claims of tighter thresholds (such as LCP 2.0 s or CLS 0.08) or FCP becoming a Core Web Vital. No Google source supports them.

## What changed since the 13 Dec 2026 report

Nothing that affects the report. Its assumptions (LCP 2.5 s, INP 200 ms, CLS 0.1, good at p75) are still correct. Optional addition: name the poor cut-offs (4.0 s, 500 ms, 0.25). One caveat to watch: for a Next.js site, soft-navigation metrics may change what field data shows from May 2027. This applies to client-side route changes.

## How WS1 measures

- Lab: mobile PageSpeed Insights (Lighthouse, simulated mid-tier phone and slow 4G). Run 3 times per URL and report the median.
- Lighthouse lab has no INP because no user interacts during the run. Use Total Blocking Time (TBT) as the lab proxy for INP. Report INP only from field data (the CrUX section of PSI, or the CrUX API) when the URL or origin has enough traffic.
- Field data is a rolling 28-day window, so a fix takes up to 28 days to show in CrUX and Search Console.
- PSI API without a key is rate-limited. If it refuses, run Lighthouse locally with the pre-installed Chromium (Chrome for Testing 158):

```bash
for i in 1 2 3; do
  CHROME_PATH=/opt/pw-browsers/chromium npx lighthouse https://growvera.com.au/ \
    --only-categories=performance --form-factor=mobile --throttling-method=simulate \
    --chrome-flags="--headless=new --no-sandbox" \
    --output=json --output-path=./lh-run-$i.json --quiet
done
# Take the median of audits["largest-contentful-paint"], ["total-blocking-time"],
# ["cumulative-layout-shift"] numericValue across the 3 runs.
```

Mobile emulation is the default (`--form-factor=mobile`), matching PSI. Local runs on a fast machine with simulated throttling should be close to PSI, but are not identical. Record which method was used.
