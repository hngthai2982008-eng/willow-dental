# A calendar that can say “just taken”

Willow began as an editorial dental studio concept with a simulated request form. The question for the booking demo was whether a guest could trust a confirmation after a refresh, even when another tab had just selected the same time.

## Design decisions

Keep the service filters and the quiet, type-led layout. Pass the selected service into a short form. Show one clinic clock and use a separate staff schedule. Restrict guests to two fictional addresses and present email as a local preview.

Availability can become stale between selection and confirmation. A unique start time would miss a shorter visit beginning near the end of a longer one. The database therefore compares the entire occupied interval per dentist. Visitors keep their original appointment until a replacement commits.

## What the tests exposed

An early cancellation returned HTTP 500 with PostgreSQL error 42501. The retirement migration keeps a cancelled row visible to the transaction that retires it. In a separate run, a deadlock (40P01) left one confirmation and one HTTP 500 in the twentieth pair. The service now retries that rolled-back transaction once.

A delayed openings response exposed another failure. The form could show a 45-minute interval after the guest switched to a 90-minute service. The form now holds the selection fixed during the request. A separate check starts with a 90-minute visit at 8 AM. The guest and front desk can propose 8:30 AM or 9 AM while the public calendar continues to block both times.

In 20 local races on the corrected build each pair produced one confirmation, one conflict and one active row after reload. Two independent PostgreSQL connections also demonstrated blocking and rejection of a 30-minute overlap between 90- and 60-minute visits. Removing the exclusion constraint in an isolated test produced two confirmations. Disabling RLS let the test role read and update another dentist's row.

These checks describe a local demonstration built with AI assistance. They provide no evidence about real patients, production throughput or clinical outcomes. See [the architecture](architecture.md) and [the repeatable walkthrough](demo.md).

## Local measurements

On 24 December 2026, Lighthouse 13.9.1 ran one navigation per public page after the booking and move fixes on the local Next.js 16.5.3 production build in headless Chromium 161 on Windows. Mobile simulation used 412 × 823 CSS pixels, 1.75 device scale, 150 ms RTT, 1,638.4 kbps throughput and 4× CPU slowdown.

| Page | Performance | Accessibility | Best practices | SEO | Largest contentful paint | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 100 | 100 | 100 | 100 | 0.9 s | 50 ms |
| Services | 100 | 100 | 100 | 100 | 1.5 s | 60 ms |
| Booking | 100 | 100 | 100 | 100 | 0.9 s | 60 ms |

These are synthetic measurements from a single machine. Run-to-run scores vary. The authenticated schedule and private links were checked with Playwright and axe. They were outside the Lighthouse sample. No field metrics or accessibility certification are claimed.
