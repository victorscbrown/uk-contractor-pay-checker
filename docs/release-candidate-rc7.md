# Release candidate RC7

Status: **released to production** 20 December 2026 together with RC8 (PR #5, `2ab2172`).
Frozen branch: `rc-7` (branch preview alias https://rc-7.uk-contractor-pay-checker.pages.dev)
Production: https://contractorpaychecker.co.uk, currently RC6 (PR #4).

## What changed

Requested after the product owner's SEO audit point: the title and H1 contained none of the searched words (umbrella, calculator, 2026/27). Commit `501a74d`. No calculation change.

| Element | RC6 | RC7 |
| --- | --- | --- |
| Title | UK Contractor Pay Checker — Know your take-home | Inside IR35 Umbrella Calculator 2026/27 – Take-Home Pay (55 characters) |
| H1 | What’s your real take-home pay? | Umbrella take-home pay calculator |
| Label above the H1 | UK UMBRELLA PAYE ESTIMATOR | INSIDE IR35 · 2026/27 TAX YEAR |
| Intro line | Enter the day rate… | **What’s your real take-home pay?** Enter the day rate… after the umbrella margin, Income Tax, National Insurance and pension. |
| Meta and Open Graph description | Estimate your UK umbrella PAYE take-home pay… | Free inside IR35 umbrella calculator for 2026/27. Enter your day rate to see your take-home pay after the umbrella margin, tax, NI and pension. No sign-up. (155 characters) |

The tax year now lives in `src/siteCopy.ts`; a Vite plugin fills `index.html` from it, and the app and FAQ read the same constant. The April rates release changes it in one place.

Target searches (Semrush UK, 17 December 2026): inside ir35 calculator 3,600 a month; umbrella company calculator 1,000; umbrella calculator 880; umbrella pay calculator 880; umbrella take home pay calculator 480.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 156 passed, including title length (60 or fewer), description length (120 to 160) and key terms |
| Browser tests, including the production-build project | 96 passed, 9 skipped (device-specific) |
| Built HTML | New title, description, Open Graph title and H1 present before JavaScript; no unfilled placeholders |
| Cloudflare preview `eb5d0b3f` | Title, description and H1 confirmed in the served HTML |
| CI on `501a74d` | Passed |

## Remaining gates

1. Product-owner acceptance of the new hero wording.
2. Product-owner approval to merge into production; then recheck the live site.
