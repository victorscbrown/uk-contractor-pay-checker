# Release candidate RC10

Status: **released to production** 21 December 2026: accepted and approved by the product owner, merged as PR #7 (`cafc95f`), CI and Cloudflare deployment passed; live page (H1, last-updated line, £500 row) and sitemap (both URLs, lastmod 2026-12-21) confirmed.
Frozen branch: `rc-10` (page preview https://rc-10.uk-contractor-pay-checker.pages.dev/inside-ir35/)
Production: https://contractorpaychecker.co.uk, currently RC9 (PR #6).

## Why

Product-owner content brief, 21 December 2026, asked for guide pages. Each page should have:
- one search intent;
- a table near the top;
- a worked example and FAQs;
- links to the calculator;
- a last-updated date and GOV.UK sources.

The first requested page was `/inside-ir35-take-home/`.

Review (Semrush UK, 21 December 2026): "inside ir35 take home" phrasings get 20–50 searches a month, while the meaning searches get far more:

| Search | Monthly searches | Difficulty |
| --- | --- | --- |
| inside ir35 | 2,900 | 21 |
| inside ir35 meaning | 1,300 | 14 |
| what does inside ir35 mean | 1,000 | 17 |
| inside ir35 vs outside ir35 | 480 | 18 |

The page was therefore built as an explainer at `/inside-ir35/`, so it doesn't compete with the homepage's "inside ir35 calculator" (3,600). The day-rate table is the hook: the current top results (Parasol, Kingsbridge, GOV.UK, Xero, Reddit) explain the rules without figures. Day-rate searches (20–90 each) are covered by the table rather than separate pages.

## What changed (commit `37cc957`)

- **New page `/inside-ir35/`**: a complete static HTML document, pre-rendered at build time with no JavaScript (2 requests: the page and the stylesheet).
  - Title "What Does Inside IR35 Mean? Take-Home Pay 2026/27" (49 characters).
  - Description of 148 characters.
  - Canonical link, Open Graph tags, visible breadcrumbs and a last-updated date.
- **Content**:
  - Day-rate table near the top for £300, £400, £500 and £600, showing per working month, per year (46 weeks), monthly average and share kept, with a taper marker on £600.
  - Worked £500 breakdown from assignment income to take-home.
  - What inside IR35 means, and who decides: the client for public sector and medium or large clients; your own company for small or wholly overseas clients. Small-client thresholds: £15m turnover, £7.5m balance sheet, 50 employees, for financial years from 6 April 2025.
  - The 45-day disagreement process, CEST, and the fee-payer.
  - Inside IR35 gives no employment rights (HMRC factsheet).
  - Umbrella vs agency PAYE, the Key Information Document, and agency liability for umbrella PAYE from 6 April 2026.
  - 5 FAQs and 8 GOV.UK sources.
- **Figures are calculated at build time by the calculator's own engine** (`src/guides/day-rate-estimates.ts`), using the calculator defaults and its illustrative £20 weekly margin. They update automatically when rates change.
- **Structured data**: Article (with dateModified), BreadcrumbList and FAQPage as standalone items, with no ratings.
- **Site groundwork**:
  - Shared header and footer components.
  - A footer "Site pages" nav on both pages.
  - A homepage FAQ link to the guide.
  - Sitemap entry.
  - Standard pay inputs moved to `src/calculator/payroll/standard-inputs.ts`, shared by the calculator and the guides.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 182 passed. The new tests pin the £500 example (£6,106.13 a month, £66,269.40 a year) and check that take-home rises and share kept falls across rates, taper on £600 only, FAQ figures, GOV.UK-only sources, title and description limits, structured data, sitemap and footer |
| Browser tests, including the production-build project | 108 passed, 9 skipped. The guide's £500 figures equal what the calculator shows for £500/day with "I don't know" (£20 margin); FAQ data equals the visible FAQ; links, breadcrumbs and sources work; no console errors; no automated WCAG 2.2 A/AA violations at 1440px and 390px |
| Real security headers (desktop and iPhone 13) | Guide: CSP header present, no console errors or CSP violations, only the page and stylesheet requested, no cookies. Homepage privacy check: 9 requests, no bodies, 0 CSP violations |
| Visual check | Desktop 1440px and iPhone 13; table visible on the first phone screen (Monthly average column hidden under 560px) |
| CI on `37cc957` | Passed |
| Cloudflare preview `077280e7` | H1, last-updated line, all four table rows and the FAQ in the served HTML |

## Remaining gates

1. Product-owner review of the page content and acceptance.
2. Approval to merge into production; then recheck the live page, run the schema.org validator on it, and request indexing for `/inside-ir35/` in Search Console.
