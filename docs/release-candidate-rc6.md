# Release candidate RC6

Status: **accepted by the product owner** 20 December 2026 13:34 GMT (frozen for acceptance the same day).
Frozen branch: `rc-6` (branch preview alias https://rc-6.uk-contractor-pay-checker.pages.dev)
Production: https://contractorpaychecker.co.uk (branch `phase-1-calculation-foundation`), currently RC5 plus the canonical-domain change (PR #2) and the 404 fix and favicons (PR #3).

## What changed

Requested after the product owner's SEO audit point: put the content in the initial HTML, not only in JavaScript.

| Change | Commit | Detail |
| --- | --- | --- |
| Build-time pre-rendering | `f584ef3` | `npm run build` renders the page in its default state with `react-dom/server` and inserts it into `dist/index.html`. The client hydrates that HTML, or renders afresh when details saved on the device would change the first render. No server, no hosting change. |
| Frequently asked questions | `2f6fc01` | Eight questions below the calculator, answered from the approved assumptions. No FAQPage structured data: Google no longer shows FAQ rich results. |
| Link previews | `0de36c2` | Open Graph and Twitter card tags, 1200×630 share image on the canonical domain. |

No calculation changed.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 153 passed |
| Browser tests (desktop, mobile, and a new production-build project against `vite preview`) | 96 passed, 9 skipped (device-specific) |
| Raw HTML of the build | Title, meta description, Open Graph image, H1, intro copy, form labels, Calculate button and all eight FAQ questions present before JavaScript runs |
| Hydration | No console errors or warnings; £500/day, 5 days, £25 margin gives £6,095.36; a reload with saved details restores them and shows the restore notice |
| Privacy and storage, production build with `public/_headers`, desktop and iPhone 13 | Unchanged from RC1: 9 same-origin requests, no POST or body, entered values never sent, no CSP violations, no cookies, 36 `ukcpc:v2:` keys expiring within 10 minutes |
| Cloudflare preview `d441bebc` | Fetched without JavaScript: H1 and all eight FAQ questions present |
| CI on `0de36c2` | Passed |

## Remaining gates

1. ~~Product-owner acceptance.~~ **Accepted** 20 December 2026 13:34 GMT.
2. ~~Merge into production.~~ **Done** 20 December 2026: PR #4, merge `675bffd`; CI and the Cloudflare Pages production deployment passed. A fetch of https://contractorpaychecker.co.uk without JavaScript returns the H1 and all eight FAQ questions.
