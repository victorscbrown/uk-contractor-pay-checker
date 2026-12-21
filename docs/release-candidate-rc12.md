# Release candidate RC12

Status: **released to production** 21 December 2026: accepted and approved by the product owner, merged as PR #9 (`84607b8`), CI and Cloudflare deployment passed; live page (H1, last-updated line, £20 row) and sitemap (3 URLs) confirmed.
Frozen branch: `rc-12` (page preview https://rc-12.uk-contractor-pay-checker.pages.dev/rolled-up-holiday-pay/)
Production: https://contractorpaychecker.co.uk, currently RC11 (PR #8).

## Why

Product-owner content brief, 21 December 2026, proposed two pages. Review (Semrush UK, 21 December 2026):

| Page | Searches | Decision |
| --- | --- | --- |
| `/why-is-employer-ni-deducted-from-my-rate/` | About 80 a month across all wordings | **Not built.** Already answered by the homepage FAQ, the breakdown and the inside IR35 worked example |
| `/rolled-up-holiday-pay/` | 1,300 a month at difficulty 9; "12.07 holiday pay" 260; "irregular hours holiday pay" 110 | **Built** |

The current top results for rolled-up holiday pay are HR, payroll and legal publishers writing for employers, with few worked figures from the worker's side. Most searchers are employers, so expected referral value is low. The page's value is umbrella and agency workers routed to the calculator and the quote check, plus authority on pay topics.

## What changed (commit `1a8f9e5`)

- **New static page `/rolled-up-holiday-pay/`**, with no JavaScript.
  - Title "Rolled-Up Holiday Pay Explained: 12.07% With Examples" (53 characters); description 159 characters.
  - Canonical link, Open Graph tags, breadcrumbs and a last-updated date.
- **Content**:
  - **Comparison table:** rolled-up against accrued holiday pay for a 37.5-hour week at £15, £20, £30 and £50 an hour, using GOV.UK's rounding. At £20 an hour, a year comes to £4,200.59 rolled up against £4,200.00 accrued.
  - **Why 12.07%:** 5.6 ÷ 46.4.
  - **£500/day umbrella example:** gross £9,263.32 = £8,265.61 work + £997.71 holiday pay; take-home £6,106.13, of which about £657.66 is holiday pay. Accrued holiday is lower each working month instead.
  - **Rules:** irregular-hours and part-year workers; England, Scotland and Wales only; leave years from 1 April 2024; not for regular hours; separate payslip item on top of minimum-wage pay; worker must be told; holiday must still be allowed; holiday records duty from 6 April 2026.
  - **Payslip checks**, linking to the quote check.
  - **5 FAQs and 7 sources:** GOV.UK ×4, Acas, LITRG and CMS.
- **Engine:** the rolled-up split now lives in `splitRolledUpGrossPence` (`holiday-pay.ts`), shared by the calculator and the guide.
- **Guide infrastructure:** shared components (`guide-kit.tsx`) and generic Article/BreadcrumbList/FAQPage data (`guide-structured-data.ts`).
- **Links and listings:** sitemap and footer entries, and a link from the calculator's holiday-pay settings.
- **Fix:** the phone column-hiding rule now applies only to the inside IR35 table.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 196 passed. New tests: GOV.UK examples (Hana £364.70 → £44.06, Mark £460 → £55.52) and Acas (Jian £1,000 → £120.70); exact £500 split; table figures; set-aside and share in the FAQ; title and description limits; GOV.UK and Acas sources; structured data; sitemap and footer |
| Browser tests, including the production-build project | 113 passed, 9 skipped. Static page, canonical link, one JSON-LD block matching the visible FAQ, quote-check link, all four columns on a phone, no console errors; no WCAG 2.2 A/AA violations on both guides at 1440px and 390px |
| Privacy and security-header check | 0 CSP violations, no request bodies |
| Visual check | Desktop and iPhone 13; calculator holiday settings link |
| CI on `1a8f9e5` | Passed |
| Cloudflare preview `16fff4b8` | H1, last-updated line, £20 row and the "Where" rule in the served HTML |

## Remaining gates

1. Product-owner review of the page and acceptance.
2. Approval to merge into production; then recheck the live page and request indexing.
