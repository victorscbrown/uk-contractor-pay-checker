# Independent calculation engine cross-check

Date: 17 December 2026
Branch: `holiday-pay-review` at `34c949f`
RC workstream: 1. Functional and calculation completion ("reconcile key scenarios against independently derived calculations")

## Result

The application's calculator agrees with a separately written engine to within 1p on assignment reconciliation, employee NI, pension and student loans across 576 scenarios. Income tax differs by between -10p and +44p per pay period. The application is the more exact of the two: it applies HMRC's whole-pound taxable-pay truncation and block free-pay rules, which the independent engine simplifies. **No calculation defect was found in these modules.**

One modelling inconsistency was found in the employer pension basis (see Finding 1). It is recorded here for a product-owner decision before RC freeze.

## Method

- **Independent engine:** written from the 2026/27 HMRC sources without reference to this repository's code. It is on the `develop` branch at commit `8f3cbf3` (`src/engine`, with 106 of its own tests, including the GOV.UK £58.66 weekly NI example).
- **Application engine:** `calculateUmbrellaTakeHome` from `src/calculator/payroll/umbrella-take-home.ts` at `34c949f`, called with the same inputs the UI builds in `src/App.tsx`.
- **Scenario grid (576 cases):** day rates £150 to £1,000 in £50 steps x weekly and monthly pay x England and Scotland x no student loan or Plan 2 x no pension or 5% employee net-pay pension x Apprenticeship Levy 0% or 0.5%. Fixed: 5 days a week, £25/week umbrella margin, employer pension 0%, tax code 1257L or S1257L, non-cumulative PAYE (the application default).
- Each payslip line from both engines was compared in pence.

## Line-by-line agreement

| Line | Largest difference | Cases differing | Within 1p |
| --- | --- | --- | --- |
| Assignment income | 0p | 0 | 576 of 576 |
| Umbrella margin | 0p | 0 | 576 of 576 |
| Gross employment pay | 1p | 8 | 576 of 576 |
| Employer NI | 1p | 16 | 576 of 576 |
| Apprenticeship Levy | 0p | 0 | 576 of 576 |
| Employee NI | 0p | 0 | 576 of 576 |
| Employee pension | 0p | 0 | 576 of 576 |
| Student loan | 0p | 0 | 576 of 576 |
| Income tax | 44p | 560 | 30 of 576 |
| Net take-home | 44p | 560 | 30 of 576 |

The 1p differences in gross pay and employer NI come from the two engines' different halfway rounding conventions in the gross-pay solve.

**Income tax difference, by pay frequency and region (independent minus application, pence per period):**

| Pay frequency | Region | Range | Mean |
| --- | --- | --- | --- |
| Weekly | England | -2 to +43 | +19.5 |
| Weekly | Scotland | -5 to +43 | +18.4 |
| Monthly | England | -10 to +34 | +12.0 |
| Monthly | Scotland | -3 to +44 | +19.3 |

**Explanation:** the application rounds taxable pay down to whole pounds before applying rates, and calculates free pay in 500-point blocks with first-period rounding up to the penny (`paye-income-tax.ts`, `freePayForCode` and `taxRoundedDownToPence`). These are HMRC's published PAYE rules. The independent engine taxes pence and divides annual free pay evenly. The application's treatment is the closer match to real payroll output.

Example (monthly, England, £400/day, 5% net-pay pension, 0.5% levy): every line matched exactly except income tax, £1,864.46 (application) against £1,864.50 (independent). Net pay was £5,099.28 against £5,099.24.

## Finding 1: employer pension basis differs from employee pension basis

- **What happens:** the employee pension is calculated on statutory qualifying earnings (weekly £120 to £967). The employer pension cost in the assignment reconciliation (`reconcile.ts`) is a percentage of *total* gross pay.
- **Why it matters:** umbrella KIDs commonly state the employer contribution as "3% of qualifying earnings", the auto-enrolment minimum. A user entering 3% from their KID is charged a larger employer cost than their umbrella would take, so the app understates take-home.
- **Size (weekly pay, 5 days, £25 margin, 5% employee pension, 3% employer):**

| Day rate | Employer pension: application | Employer pension: qualifying earnings | Net pay difference per week |
| --- | --- | --- | --- |
| £250 | £31.51 | £25.41 | £3.05 |
| £400 | £50.58 | £25.41 | £12.43 |
| £600 | £76.00 | £25.41 | £25.47 |

- **Default behaviour is unaffected:** the employer pension rate defaults to 0%, so the default journey is not affected.
- **Recommendation:** apply the employer percentage to qualifying earnings by default, with the field hint saying so. Optionally add a "percentage of total pay" choice for umbrellas that quote it that way. This needs a product-owner decision before RC freeze.

## Related default settings for product-owner decision (not defects)

- **Employer pension defaults to 0%.** Most umbrellas deduct at least the 3% auto-enrolment minimum from assignment income, so the default overstates take-home by about £25 a week at £400 a day.
- **Apprenticeship Levy defaults to 0%** unless confirmed by the umbrella. Most large umbrellas pass on 0.5%.
- **Each payslip is a single period.** The brief also asks for weekly, two-weekly, monthly and yearly figures together, allowing for weeks not worked. This is a feature request, not an RC blocker.

## Reproducing

The comparison harness lives outside this repository (it imports both engines). To repeat it, check out `develop` at `8f3cbf3` beside this branch. Then call both engines over the grid above and compare `PayLines` fields with the application's `UmbrellaTakeHomeResult`. Raw results (576 rows, every line from both engines in pence) are in [`docs/evidence/independent-engine-cross-check-2026-12-17.json`](evidence/independent-engine-cross-check-2026-12-17.json).
