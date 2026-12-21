# Release candidate RC11

Status: **released to production** 21 December 2026: accepted and approved by the product owner, merged as PR #8 (`221462a`), CI and Cloudflare deployment passed; live title and new FAQ confirmed. Partner pack and umbrella email updated to mention the check.
Frozen branch: `rc-11` (branch preview alias https://rc-11.uk-contractor-pay-checker.pages.dev)
Production: https://contractorpaychecker.co.uk, currently RC10 (PR #7).

## Why

Product-owner positioning review, 21 December 2026: be "the checker", not another calculator.

Search data (Semrush UK, 21 December 2026) argued against changing the title and heading:

| Search | Monthly searches |
| --- | --- |
| inside ir35 calculator | 3,600 |
| umbrella company calculator | 1,000 |
| umbrella calculator | 880 |
| key information document (mostly not umbrella) | 210 |
| key information document umbrella company | 0 |
| umbrella payslip | 20 |
| switch umbrella company | 20 |

Checking was therefore built as a feature instead.

Partner links are deliberately not tied to check results. HMRC Spotlight 55 warns about comparison and broker websites marketing umbrella companies.

The feature was brought forward from April so it is live for January contract starts and the 4 January partner emails.

## What changed (commit `f52de97`)

- **New panel after the breakdown, "Does your umbrella's quote add up?"**
  - Two optional fields for one pay period: the gross pay and the total take-home (including any payment outside the payslip) from a Key Information Document or payslip.
  - Each field shows our estimate. The comparison updates as you type.
  - Inputs are kept in memory only: never saved to the device, never sent.
- **Logic** (`src/calculator/quote-check.ts`):

  | Figure | Matches within | "Much" different beyond |
  | --- | --- | --- |
  | Gross pay | 1% or £5 a week, whichever is larger | 5% |
  | Take-home (also moves with tax code, pension, student loan) | 2% or £5 a week, whichever is larger | 10% |

  Much lower gross with take-home not lower is the split-pay pattern from HMRC's disguised remuneration payslip example (£783.09 correct gross against £506.30 plus £204.29 paid outside the payslip). It gets its own warning.
- **Messages and links**:
  - Each band names likely innocent causes and what to ask the umbrella.
  - Any difference shows three GOV.UK links (HMRC payslip check, HMRC tax-avoidance schemes, working through an umbrella company).
  - The panel always says it "checks the numbers, not the company".
- **Discovery and FAQ**: a link from the result card to the panel, and a new FAQ, "How can I check my umbrella's Key Information Document or payslip?" (10 questions, also in the FAQPage data).
- **Unchanged**: title, heading and calculations.

## Evidence

| Check | Result |
| --- | --- |
| Unit tests | 189 passed. New tests: HMRC's two example payslips (correct = match; avoidance = much lower gross plus split-pay pattern, or much lower both when only the payslip net is entered), allowance edges on monthly and small weekly pay, band edges, empty or invalid inputs |
| Browser tests, including the production-build project | 114 passed, 9 skipped. New tests: matching, split-pay and much-higher cases on desktop and mobile; only gov.uk links; no network requests while typing; quoted figures not in local or session storage |
| Accessibility | No automated WCAG 2.2 A/AA violations with the panel showing warnings, desktop and iPhone 13 |
| Privacy and security-header check (desktop and iPhone 13) | 9 requests, no bodies, no sentinel values sent, 0 CSP violations |
| Visual check | Desktop 1440px and iPhone 13 with warnings showing |
| CI on `f52de97` | Passed |
| Cloudflare preview `282ed241` | New FAQ in the served HTML (the panel appears after calculating) |

## Remaining gates

1. Product-owner try-out on the preview: calculate, then enter figures from a real or example Key Information Document.
2. Acceptance and approval to merge into production; then recheck the live site and add the check to the partner emails.
