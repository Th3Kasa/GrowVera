# Quote page log

One logged change a month to /book or the free-check form, so booked quote visits can be compared before and after each change.

## 16 Dec 2026: /book, tap-to-call in the hero

- Page: /book (390x844 phone).
- Before: no tap-to-call in the header or first screen. First `tel:` link at y about 4410. Primary button "Book a short call with Basem" at y=685 (288x48).
- Change: added a `gv-btn gv-btn--ghost` "Call 02 8776 6399" (`SITE.phoneHref`, `SITE.phone`) under the primary button in the mobile hero. File: `src/app/book/page.tsx`. No terms, prices or legal wording changed.
- After: call button at y=745, 197x48, bottom edge y=793 (inside 844). Screenshot kept outside the repo.

## Compare enquiry counts from 16 Dec 2026

Compare the 30 days before (16 Nov to 15 Dec) with the 30 days after (16 Dec to 14 Jan): Cloudflare Web Analytics page views for /book, and the number of bookings and enquiries that came via /book (Cal.com bookings, calls to 02 8776 6399). Compare bookings per 100 page views, not raw counts, and note any traffic or ad changes in the window.
