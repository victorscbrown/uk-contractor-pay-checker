# Release candidate RC8

Status: **released to production** 20 December 2026: accepted and approved by the product owner, merged as PR #5 (`2ab2172`), CI and Cloudflare deployment passed, live site checked (title, H1, weeks field with default 46, new FAQ).
Frozen branch: `rc-8` (branch preview alias https://rc-8.uk-contractor-pay-checker.pages.dev)
Production: https://contractorpaychecker.co.uk, currently RC6 (PR #4). RC8 includes RC7 (search-term title and H1), which was not merged separately.

## Why

Product-owner review, 20 December 2026: the £500/day example showed £73,144 a year because yearly figures assumed pay in all 52 weeks. Comparable calculators assume time off (ContractorUK umbrella calculator 46 weeks; ContractorCalculator 44 weeks; many day-rate guides 220 days), so the figure looked inflated. "Per month" also meant a working month here but yearly ÷ 12 elsewhere.

The review also found that the personal allowance taper above £100,000 was not applied to yearly figures.

## What changed (commit `d143ae4`)

- **Weeks worked per year** input, default 46, whole weeks 1 to 52, numeric keypad on phones. Day rate now spans the row; days and weeks sit side by side.
- **Yearly projection** (`src/calculator/payroll/annual-projection.ts`):
  - Gross pay, employee NI, pension, student loans and employer costs scale with weeks worked (they apply only in paid periods).
  - Income Tax is worked out once for the year's taxable pay under the tax code (cumulative PAYE at year end), so allowance for weeks off is not lost. Simply scaling payday take-home by 46/52 would understate the year by about £1,450 at £500/day.
  - Above £100,000 adjusted net income (taxable pay less gross relief-at-source pension), the tax code is reduced by £1 of allowance for every £2, as HMRC does. Flat-rate codes (BR, D0, D1, 0T, NT) are unchanged.
- **Result labels:**
  - The headline reads "Estimated take-home per working month" (or week, fortnight, 4-week period).
  - The tiles are split into "While you’re working" (per week, per 2 weeks, per month) and "Over a year of N weeks’ work" (per year, monthly average).
  - A note explains the year; when the taper applies, a highlighted note gives the extra tax and says payslips won't take it unless HMRC changes the code.
- **Share text, saved comparisons and screen-reader announcement** include the weeks and the yearly figure.
- **FAQ**: "Why is the yearly figure lower than 12 months’ pay?" (9 questions).

The payday calculation itself is unchanged: £500/day, £25 margin, monthly, 1257L still gives £6,095.36.

## Figures (£500/day, 5 days, £25 weekly margin, defaults)

| Weeks worked | Per year | Monthly average | Allowance taper tax |
| --- | --- | --- | --- |
| 52 (RC7 showed £73,144.32) | £71,395.04 | £5,949.59 | £1,748.00 |
| 46 (default) | £66,154.00 | £5,512.83 | none (adjusted net income under £100,000) |

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 167 passed, including 11 projection tests: £500/day at 46 and 52 weeks pinned; weeks off keep allowance; weekly and monthly pay give the same year; taper matches the annual liability (England and Scotland) within £10; full allowance lost at high pay; flat-rate codes untouched; invalid weeks rejected |
| Browser tests, including the production-build project | 102 passed, 9 skipped (device-specific) |
| Privacy check on the production build with real headers (desktop and iPhone 13) | 9 requests, no request bodies, no sentinel values sent, no CSP violations, no cookies or sessionStorage, saved details expire within 10 minutes |
| Visual check | Form and result on 1440px desktop and iPhone 13; comparison card |
| CI on `d143ae4` | Passed |
| Cloudflare preview `06e664ce` | Weeks field, hint, default 46 and new FAQ in the served HTML |

## Remaining gates

1. Product-owner acceptance of RC8 (and the RC7 hero wording it includes).
2. Product-owner approval to merge into production; then recheck the live site.
