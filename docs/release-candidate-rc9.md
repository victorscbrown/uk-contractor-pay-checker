# Release candidate RC9

Status: **released to production** 21 December 2026: accepted and approved by the product owner, merged as PR #6 (`f9b717b`), CI and Cloudflare deployment passed, live sitemap lastmod confirmed as 2026-12-21.
Frozen branch: `rc-9` (branch preview alias https://rc-9.uk-contractor-pay-checker.pages.dev)
Production: https://contractorpaychecker.co.uk, currently RC8 (PR #5).

## Why

Product-owner audit point, 21 December 2026: add WebApplication/SoftwareApplication, FAQPage and BreadcrumbList structured data, without fake ratings.

The review found:
- **SoftwareApplication rich results** need a rating or review, which we don't have, so the calculator markup is descriptive only.
- **FAQ rich results** stopped appearing in Google Search on 7 May 2026. The markup is still read by Google for understanding and used by Bing, so it is kept, at near-zero cost.
- **BreadcrumbList** doesn't apply to a one-page site; add it with the first sub-page.
- **WebSite structured data** wasn't in the audit, but it is Google's documented way to choose the site name shown above results, so it was added.

## What changed

Structured data commit `d9983c9`. Sitemap date commit `14f2cdf`, from 20 December, also ships in this release.

- One JSON-LD block in the page head, built at build time from `src/structuredData.ts`:
  - **WebSite**: name "UK Contractor Pay Checker" (matches the header and og:site_name), alternate name "Contractor Pay Checker", URL, en-GB.
  - **WebApplication**: FinanceApplication, free (price 0 GBP), description = meta description, any operating system, requires JavaScript. No ratings or reviews.
  - **FAQPage**: the 9 visible questions and answers, built from the same list as the page (moved to `src/faqItems.ts`).
- `<` is escaped in the JSON, so the data can't close the script early. A JSON-LD data block isn't executed, so the strict CSP is unaffected.
- Build stamps `sitemap.xml` `<lastmod>` with the release commit's date.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 173 passed, including: site name, free finance app, no rating or review keys anywhere, FAQ data equals the FAQ list, escaped script, placeholder once in the head |
| Browser tests, including the production-build project | 104 passed, 9 skipped. The served HTML has exactly one JSON-LD block whose FAQ questions and answers equal the visible FAQ text, and the sitemap carries the commit date |
| Privacy and security-header check (desktop and iPhone 13) | 9 requests, no request bodies, no sentinel values sent, 0 CSP violations, no cookies or sessionStorage |
| CI on `d9983c9` | Passed |
| Schema.org validator (product owner, first build `d9983c9`) | 0 errors, 0 warnings; listed WebApplication and FAQPage. WebSite was not listed as its own item, most likely because both pointed to it with isPartOf. Fixed by removing the cross-references (`9ab0be2`) so WebSite stands alone; re-run by the product owner on 21 December 2026: **3 items (WebSite, WebApplication, FAQPage), 0 errors, 0 warnings** |

## Remaining gates

1. Product-owner acceptance, then approval to merge into production; then recheck the live site.
