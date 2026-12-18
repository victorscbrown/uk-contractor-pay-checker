# Payroll validation matrix — 2026/27

## Purpose and status

This document records reference scenarios used to validate the Phase 1 calculation engine. The expected values below are deterministic module-level calculations using the published 2026/27 parameters. They are not a claim that the calculator reproduces every HMRC Basic PAYE Tools result or an umbrella provider's actual payslip.

**Source validation status (12 December 2026; latest verified application-code revision `e8027f2`):** both GitHub Actions workflows (push run `49036322283` and pull-request run `49036324245`) passed against code commit `bb003730dff2ea793c9b86c9cd9397997d186d51`. The suite includes dependency installation, `npm audit`, TypeScript typecheck, unit tests, production build, and desktop/mobile Playwright tests. The latest privacy regression also checks same-origin request methods and payloads for synthetic financial inputs. Automated checks are not manual accessibility certification or physical-device testing. The current branch preview deployed at https://d3d83daf.uk-contractor-pay-checker.pages.dev (deployment commit `4e71169`, documentation-only after the code revision). Its rendered response returned HTTP 200 and the configured CSP and static-host security headers; see `docs/accessibility-privacy-verification-2026-12-12.md`. Documentation commits after this code revision update evidence records; they do not change the application code. Independent live HMRC interactive comparison and payroll-practitioner review remain outstanding; see `docs/payroll-practitioner-review.md`, `docs/holiday-pay-practitioner-review.md` and `docs/release-readiness.md`.

## Reference scenarios

| Area | Scenario | Expected result | Test coverage |
|---|---|---:|---|
| Assignment | £1,000 weekly assignment income, £20 margin, £96 employer NI threshold, 15% employer NI | Gross employment pay £864.69; employer NI £115.30; residual £0.01 | Assignment reconciliation tests |
| PAYE — rUK | Monthly £3,000, 1257L, non-cumulative | £390.20 estimated tax | PAYE tests; HMRC computerised routine |
| PAYE — Scotland | Monthly £3,000, S1257L, non-cumulative | £392.27 estimated tax | PAYE tests; matches HMRC Scottish Table C2 |
| PAYE — Scottish advanced/top boundary | Monthly £15,000, S1257L, non-cumulative | £5,666.00 estimated tax | Scottish upper-band regression test; matches HMRC Table C5 |
| PAYE — external cumulative comparison | Monthly £3,000, 1257L, month 6; £18,000 YTD gross; £1,951.60 prior tax | £390.40 current tax; £2,342.00 cumulative liability | Matches published PayDocs 2026/27 example |
| Umbrella pipeline — four-frequency comparison | £30,000 annual-pay worked example; no pension or student loan | Weekly £483.13; fortnightly £966.26; four-weekly £1,932.51; monthly £2,093.64 net | End-to-end regression reproduces published AfterTaxSalary PAYE and NI figures |
| Employee NI | Monthly £3,000, category A | £156.16 employee NI | Period NI tests |
| Student loan | Monthly £3,000, Plan 2 | £49 deduction after whole-pound rounding | Student-loan tests |
| Postgraduate loan | Monthly £3,000 | £75 deduction after whole-pound rounding | Student-loan tests |
| Student loan — HMRC worked example | Weekly £565, Plan 1 | £4 deduction (HMRC published example) | Student-loan regression test |
| Postgraduate loan — HMRC worked example | Monthly £2,083 | £19 deduction (HMRC published example) | Student-loan regression test |
| Combined loans | Monthly £3,000, Plan 2 plus postgraduate | £124 total | Student-loan tests |
| Combined umbrella payroll | £3,000 monthly gross; £100 margin; 15% employer NI above £417; 0.5% levy allocation; 3% employer pension; Plan 2 + postgraduate; 5% employee pension | Assignment £3,592.45; employer NI £387.45; levy £15; employer pension £90; PAYE £390.20 (RAS) / £365.40 (net pay); employee NI £156.16; loans £124; net £2,230.44 under either pension method | `tests/umbrella-take-home.test.ts`; combined fixture independently derived; included in the latest green full-suite CI at `b11010b` |
| Pension — relief at source | Monthly £3,000, 5% of £2,480 qualifying earnings | £124 gross contribution; £99.20 payroll deduction; £24.80 basic-rate relief | Pension tests |
| Pension — net pay | Same qualifying earnings and 5% employee rate | £124 gross contribution deducted before PAYE taxable pay is calculated | Pension and pipeline tests |
| Rolled-up holiday | £1,000 work pay at 12.07% | £120.70 holiday pay; £1,120.70 total gross component | Holiday estimator and integration tests; matches GOV.UK example |\n| Holiday accrual | 68 hours worked × 12.07% | 8.2076 hours, rounded to 8 hours | Holiday estimator test; matches GOV.UK example |

## Statutory reference points checked

- **Income Tax:** 2026/27 Personal Allowance £12,570; rUK basic/higher/additional rates 20%/40%/45%; Scottish taxable-income bands 19%, 20%, 21%, 42%, 45% and 48%. The Scottish advanced-rate taxable band runs from £62,431 to £125,140, giving a band width of £62,710.
- **Employee Class 1 NI:** standard category A rates 8% between the Primary Threshold and Upper Earnings Limit, then 2%; 2026/27 weekly thresholds £242 and £967, fortnightly £484 and £1,934, four-weekly £968 and £3,868, monthly £1,048 and £4,189.
- **Employer Class 1 NI:** standard category A rate 15%; 2026/27 monthly Secondary Threshold £417. The assignment module requires the caller to supply the correct threshold for the pay period.
- **Student and postgraduate loans:** Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000, postgraduate £21,000; recovery rates 9% and 6%. The payroll earnings basis is the same gross pay used for employer secondary Class 1 NI.
- **Workplace pension qualifying earnings:** 2026/27 lower and upper qualifying earnings limits £6,240 and £50,270 annually, with period-specific bands supplied by The Pensions Regulator.

## Important modelling qualifications

1. **PAYE is an estimator, not HMRC payroll software.** Supported numeric/L, BR, D0, D1 and NT paths now implement HMRC's published free-pay construction, whole-pound taxable-pay rounding and downward penny tax rounding. The regulatory deduction cap, week 53, 27th fortnightly payday, 14th four-weekly payday, K codes, prior-employer adjustments and many special tax-code cases are not implemented.
2. **PAYE comparison remains limited.** One published third-party monthly cumulative example is reproduced. The other frequency and jurisdiction cases are method-based regression tests, not direct HMRC Basic PAYE Tools or commercial payroll-engine comparisons. Practitioner review remains outstanding.
3. **Employee NI supports category A only.** Directors' annual method, deferment, category-specific rates and irregular/additional NI periods are excluded.
4. **Pension uses the statutory qualifying-earnings band as an illustration.** Scheme-specific pensionable pay, enrolment eligibility, salary sacrifice, employer contribution rules and higher-rate relief are not determined.
5. **Student loans use Class 1 NI-able earnings.** Only one undergraduate plan plus a postgraduate loan is modelled. Priority attachment orders, protected earnings, notices and unusual pay periods are excluded. Multi-week calculations follow HMRC's average-weekly method and multiply the rounded weekly deduction.
6. **Holiday pay requires correct classification and payroll data.** The caller remains responsible for irregular-hours/part-year eligibility, normal remuneration, leave-year records and statutory protections.
7. **Umbrella-specific items are not yet included.** Examples include attachment orders, salary advances, insurance, benefits, expenses, statutory payments and provider-specific deductions.
8. **Employer-side cost assumptions matter.** Apprenticeship Levy is only an explicitly supplied allocation; the statutory levy depends on the employer's annual pay bill and allowance. Employment Allowance or umbrella-specific allocation policies are not inferred.

## Independent reference checks added

The regression suite now includes worked examples published by GOV.UK:
- Student Loan Plan 1: weekly earnings of £565 produce a £4 deduction after 9% calculation and whole-pound rounding.
- Postgraduate Loan: monthly earnings of £2,083 produce a £19 deduction after 6% calculation and whole-pound rounding.

The holiday-pay regression suite also includes:
- 68 hours worked × 12.07% = 8.2076 hours, rounded to 8 hours.
- £1,000 total pay × 12.07% = £120.70 rolled-up holiday pay.

These checks validate the corresponding statutory arithmetic examples. They do not validate worker classification, the complete leave-year ledger, payroll-provider implementation or all holiday-pay protections.

## External comparison scenario pack — prepared, execution outstanding

A repeatable [external payroll comparison pack](./external-payroll-comparison-pack.md) now defines isolated weekly, fortnightly, four-weekly and monthly PAYE/NI cases, cumulative PAYE inputs, umbrella assignment-cost inputs, holiday-pay fixtures and a results register. It separates known arithmetic expectations from results that must be captured from HMRC or a recognised payroll engine. No external run is claimed until the results register is completed with the comparator version, run date and exact inputs.

The pack also records the GOV.UK employer recordkeeping requirement effective 6 April 2026: detailed annual-leave and holiday-pay records must be retained for at least six years. The calculator does not provide that recordkeeping function.

## Combined umbrella payroll regression — completed internally, external comparison outstanding

The combined fixture in `tests/umbrella-take-home.test.ts` reconciles employer-side assignment funding and employee deductions in one monthly scenario. It compares relief-at-source and net-pay pension treatment, with both Plan 2 and postgraduate loan deductions. Both methods produce £769.56 total employee deductions and £2,230.44 net take-home in this basic-rate example. This is an independently derived arithmetic regression, not a matched HMRC interactive or commercial payroll-engine result. The test passed in both CI workflows for commit `e863193` (116 unit tests across 15 files; 33 browser tests passed, 5 desktop-project skips).

## Independent umbrella and payroll-software comparison — outstanding

**Primary comparator: HMRC's dedicated umbrella-pay calculator.** HMRC's official [Work out pay from an umbrella company](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) service estimates gross pay, net pay and deductions for a single umbrella role. HMRC updated it on 6 April 2026 for the 2026/27 tax year. It requires the assignment rate and is designed around standard category A National Insurance; HMRC says results are most accurate for workers aged 21 or over and below State Pension age. This is materially closer to this product's end-to-end use case than a standalone PAYE calculator. The live calculator redirected to a cookie/session-blocked page in this browser session, so no live comparison is claimed yet.

**Secondary comparator: HMRC's public PAYE tax calculator.** This is suitable for isolating the Income Tax component and supports weekly, fortnightly, four-weekly and monthly pay periods. HMRC updated it for 2026/27 on 6 April 2026. Cumulative cases may require previous-period gross pay and tax due. The live calculator also requires a working cookie-enabled session, so no live result comparison is claimed yet.

HMRC Basic PAYE Tools remains a separate payroll-software reference. The current HMRC download page lists version 26.1.26134.173934 for 2026/27. It is intended for employers with fewer than 10 employees and requires employer registration and PAYE Online access. It is not an unauthenticated public calculator. No claim of comparison with Basic PAYE Tools or another commercial payroll engine is made.

The dedicated HMRC umbrella calculator is the preferred end-to-end comparator for standard umbrella scenarios, but its public guidance does not establish that it validates every feature in this implementation (including holiday accrual/taken, every pension method, loan notices or provider-specific deductions). The standalone PAYE calculator validates Income Tax only. Use each tool only for the scope it supports; other components still require official tables, worked examples, payroll software or anonymised payslips.

The next comparison pack should record, for each scenario: tax year; payment date and pay period; tax code and cumulative/non-cumulative basis; taxable and NI-able gross; year-to-date pay and tax; NI category; pension scheme method and pensionable pay; student-loan notices; employer-side assignment costs; and holiday-pay treatment. Compare PAYE, employee NI, loan deductions, pension deductions, gross pay and net pay separately. Record the exact software/version and any rounding differences.


## Controlled pay-frequency regression matrix — automated, not externally certified

A new automated fixture covers a common £3,000 gross-pay input in each supported standard frequency. It independently asserts each module's deterministic expected output and the period-specific NI thresholds. The test file is `tests/pay-frequency-regression-matrix.test.ts`.

| 2026/27 standard frequency | PAYE: 1257L, England, non-cumulative | Employee NI: category A | Plan 2 student loan | Employee pension: 5% net-pay | Employer pension illustration: 3% |
|---|---:|---:|---:|---:|---:|
| Weekly | £975.90 | £98.66 | £219 | £42.35 | £25.41 |
| Fortnightly | £716.62 | £137.32 | £168 | £84.70 | £50.82 |
| Four-weekly | £406.62 | £162.56 | £64 | £126.00 | £75.60 |
| Monthly | £390.50 | £156.16 | £49 | £124.00 | £74.40 |

**How to interpret this matrix:** £3,000 is deliberately held constant as the gross amount for each different period. These figures are therefore not annual-equivalent salary comparisons. PAYE values are generated by the estimator's prorated annual-band model; student-loan values use the module's HMRC weekly-multiplied or monthly threshold method; pension values use the statutory qualifying-earnings illustration. The figures are regression expectations for this codebase, not values copied from HMRC's live calculators or a commercial payroll engine.

The NI figures use the published 2026/27 category A thresholds for the selected period and the 8% / 2% rates. The new tests also assert the primary threshold and upper earnings limit separately, reducing the risk that an apparently correct deduction masks an incorrect threshold.

**Validation status:** automated cross-frequency regression coverage added; live HMRC NI/PAYE reconciliation, payroll-software comparison and specialist sign-off remain outstanding. No external certification is implied.

## HMRC pay-period reference checks — source review completed, live comparison outstanding

The 2026/27 HMRC employer guide confirms the estimator's four standard pay frequencies are distinct statutory earnings periods. Fortnightly PAYE uses tax weeks 2, 4, 6 and so on; four-weekly PAYE uses weeks 4, 8, 12 and so on. A 27th fortnightly payday or 14th four-weekly payday requires separate handling, as does weekly week 53. Those additional-payday cases are not implemented by the current estimator and remain explicitly out of scope. The PAYE estimator rejects period numbers 53, 27 and 14 for weekly, fortnightly and four-weekly frequencies respectively; regression coverage now asserts these rejections rather than allowing them to be processed as ordinary periods.

HMRC's 2026/27 employee National Insurance calculator was updated on 6 April 2026 and supports weekly, fortnightly, four-weekly and monthly pay frequencies. The public guidance says it can be used by software developers to check payroll calculations. However, opening its live "Start now" journey in this browser session redirects to HMRC's cookie/session-blocked page. No interactive NI result has therefore been captured and no direct HMRC calculator comparison is claimed.

HMRC's National Insurance Manual, NIM11002 (updated 12 November 2026), states that the exact-percentage method calculates employee and employer NICs separately and rounds each contribution calculation to the nearest penny, disregarding amounts below £0.005. This is the relevant official rounding reference for the estimator's standard category A percentage method. It does not, by itself, certify the complete implementation or replace a live calculator/payroll-software comparison.

The 2026/27 "Taxable pay tables: manual method" PDF is specifically intended for the small number of employers exempt from online RTI filing. It describes the manual Tables A and B–D method, including rounding taxable pay down to whole pounds. It is useful evidence of HMRC manual-table mechanics, but it is not a substitute for comparing the current estimator with HMRC's live PAYE calculator or RTI payroll software.

**Result of this source review:** published statutory period thresholds and the supported standard category A rates are documented and covered by automated regression tests. The source review has also confirmed the important additional-payday exclusions. Live period-by-period reconciliation remains outstanding because the HMRC calculator journeys are session-blocked here. No claim of HMRC live calculator parity or payroll-software certification is made.

## External annualised umbrella benchmark — completed, limited scope

A published 2026/27 example from [Pay Maths' umbrella calculator](https://paymaths.co.uk/calculators/umbrella-company/) was transcribed into a regression fixture. The source scenario is £500/day × 5 days × 46 weeks, £25 weekly umbrella margin, England, no Apprenticeship Levy, no employer or employee pension, no student loan, and standard category A NI.

| Output | Published benchmark | Engine regression |
|---|---:|---:|
| Assignment income | £115,000.00 | £115,000.00 |
| Umbrella margin | £1,150.00 | £1,150.00 |
| Employer NI | £14,197.83 | £14,197.83 |
| Gross employment pay | £99,652.17 | £99,652.17 |
| Income Tax | £27,292.87 | £27,292.87 |
| Employee NI | £4,003.64 | £4,003.64 |
| Annual take-home | £68,355.66 | £68,355.66 |

Automated coverage: `tests/external-umbrella-benchmark.test.ts`.

**Important limitations:** this is an independent third-party published example, not an HMRC result, payroll-software certification or specialist sign-off. It validates the annualised assignment-cost, annual Income Tax and annual employee NI arithmetic for this one standard case. The source explicitly calculates employer NI against the annual £5,000 threshold and describes pay-period payroll results as potentially differing by small amounts. The current interactive app instead estimates individual weekly/fortnightly/four-weekly/monthly periods and does not accept weeks-worked-per-year as an input. Therefore this benchmark must not be represented as an exact period-by-period UI comparison.

**HMRC direct comparison remains blocked:** the official [HMRC umbrella-pay calculator](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) page confirms it was updated for 2026/27 on 6 April 2026, but opening its “Start now” journey in the current browser session redirects to a cookie/session error (“You need to change your browser settings to allow cookies to be used and then start again”). No HMRC interactive output has been captured, so no HMRC live comparison is claimed. HMRC's published [2026/27 employer PAYE guide](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions) remains the official reference for payroll operation and pay-period treatment.

The next independent validation step remains a genuine HMRC session or an approved payroll-software comparison using identical pay-period inputs, followed by payroll-specialist review. The annualised third-party fixture is an additional regression safeguard, not a substitute.

### External comparator check — 12 December 2026

A second current 2026/27 public payroll comparator (HRjoy) publishes a first-period monthly worked case of £2,500 gross on code 1257L, with PAYE £290.20 and category A employee NI £116.16. This agrees with the project's standard £30,000 annual salary monthly regression baseline for PAYE and employee NI. HRjoy's example includes a relief-at-source qualifying-earnings pension deduction, so only the PAYE and NI components are compared; the pension/net figures are not treated as directly equivalent.

The official HMRC umbrella and PAYE interactive calculators were attempted again on 12 December 2026. Both redirected to session-blocked pages requiring browser cookies; no live HMRC interactive result was obtained. Their guidance pages confirm that both tools were updated for 2026/27. The umbrella calculator is scoped to one role and category A NI; the PAYE calculator supports weekly, fortnightly, four-weekly and monthly pay periods and can require prior-period totals.

This adds independent third-party corroboration but does not replace an HMRC interactive result or the planned payroll-practitioner review. No practitioner has been contacted or engaged. Reviewer procurement options and a non-binding fee estimate are recorded in `docs/release-readiness.md`.

| Scottish combined umbrella payroll | £3,000 monthly gross; S1257L; £124 net-pay pension; Plan 2 and postgraduate loan | PAYE £366.23; employee NI £156.16; pension £124; loans £124; total deductions £770.39; net £2,229.61 | `tests/umbrella-take-home.test.ts`; independently derived; passed both CI workflows at `bb00373` |
| Rolled-up holiday payroll integration | £1,000 work pay plus 12.07% rolled-up holiday pay | Holiday pay £120.70; gross £1,120.70; PAYE £14.40; employee NI £5.82; net £1,100.48 | `tests/umbrella-holiday-integration.test.ts`; independently derived; passed both CI workflows at `b11010b` |

## Final integrated regression additions — 12 December 2026

The final combined payroll regression pass adds two integration boundaries to the existing fixture set:

| Scenario | Independently derived expected result | Coverage |
|---|---|---|
| Scottish monthly umbrella payroll: £3,000 gross; S1257L; £124 net-pay pension; Plan 2 and postgraduate loan | PAYE £366.23; employee NI £156.16; pension £124; Plan 2 £49; postgraduate £75; total deductions £770.39; net pay £2,229.61 | `tests/umbrella-take-home.test.ts`; passed in both CI workflows at `bb00373` |
| £1,000 work pay plus 12.07% rolled-up holiday pay | Holiday pay £120.70; gross £1,120.70; PAYE £14.40; employee NI £5.82; total deductions £20.22; net pay £1,100.48 | `tests/umbrella-holiday-integration.test.ts`; passed in both CI workflows at `d2c1816` |

The Scottish fixture combines jurisdiction-specific PAYE with net-pay pension treatment and both loan deductions. The holiday fixture checks that rolled-up holiday pay flows through the umbrella payroll tax and NI calculations. These are deterministic reference calculations, not direct HMRC interactive outputs or independent payroll-software certification.

**Latest code CI evidence:** push run [49032075111](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49032075111) and pull-request run [49032078691](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49032078691) both completed successfully for code commit `bb003730dff2ea793c9b86c9cd9397997d186d51`. Both workflows completed all configured steps, including npm audit, typecheck, unit tests, production build and desktop/mobile Playwright tests. The latest test extension checks request methods and payloads as well as existing privacy regression conditions.

## Required before public launch

- Run HMRC's dedicated umbrella-pay calculator against controlled 2026/27 standard category A scenarios; record the assignment rate, period, inputs, gross/net outputs and each deduction.
- Run the standalone HMRC PAYE calculator against controlled 2026/27 weekly, fortnightly, four-weekly and monthly scenarios, including cumulative and non-cumulative tax codes; record inputs, outputs and any rounding differences.
- Obtain payroll-specialist review of the calculation sequence, PAYE code handling, pension treatment and holiday-pay implementation.
- Compare a controlled set of weekly, fortnightly, four-weekly and monthly scenarios with HMRC Basic PAYE Tools or a recognised payroll system.
- If suitable examples are available, compare a small number of redacted or synthetic umbrella pay-advice examples with known assignment income, margin, employer NI, pension treatment and deductions. This is supplementary evidence, not a prerequisite for the initial independent review; do not request or retain personal identifiers.
- Record each discrepancy, its explanation, and a regression test before accepting the scenario.
- Complete dependency/security audit and review the npm audit findings before production deployment.

## Official sources

- HMRC, [Work out pay from an umbrella company](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) (dedicated umbrella gross/net calculator; updated 6 April 2026).
- HMRC, [Work out an employee’s Income Tax — public PAYE calculator](https://www.gov.uk/guidance/work-out-an-employees-income-tax).
- HMRC, [Rates and thresholds for employers 2026 to 2027](https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027).
- HMRC, [Income Tax rates and allowances for 2026 to 2027](https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past).
- HMRC, [Collection of student loans from 6 April 2026](https://www.gov.uk/government/publications/payroll-technical-specifications-student-loans/collection-of-student-loans-from-6-april-2026).
- HMRC, [2026 to 2027 Student and Postgraduate Loan deduction tables](https://www.gov.uk/government/publications/sl3-student-loan-deduction-tables/2026-to-2027-student-and-postgraduate-loan-deduction-tables).
- HMRC, [Work out an employee's National Insurance contributions](https://www.gov.uk/guidance/work-out-an-employees-national-insurance-contributions) (2026/27 calculator guidance; updated 6 April 2026).
- HMRC, [NIM11002 — Class 1 exact percentage method](https://www.gov.uk/hmrc-internal-manuals/national-insurance-manual/nim11002) (employee/employer NIC calculation and penny rounding; updated 12 November 2026).
- HMRC, [Taxable pay tables: manual method](https://www.gov.uk/government/publications/taxable-pay-tables-manual-method) (2026/27 manual tables; intended for employers exempt from online RTI filing).
- The Pensions Regulator, [Earnings thresholds for 2026 to 2027](https://www.thepensionsregulator.gov.uk/employers/new-employers/im-an-employer-who-doesnt-have-to-provide-a-pension-now/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds).


## Historical anonymised umbrella payslip — arithmetic-only fixture

A one-page pay advice document supplied for validation is dated **12 August 2022** (the uploaded filename says August 2026, but the document itself says 2022). It is therefore retained as historical structural evidence only, not as a 2026/27 statutory benchmark.

| Payslip line | Amount |
|---|---:|
| Funds received | £2,500.00 |
| Employer statutory costs (combined; not itemised) | £308.21 |
| Employer pension | £25.41 |
| Company margin | £15.00 |
| Employee gross pay | £2,151.38 |
| Salary | £1,911.32 |
| Holiday pay | £240.06 |
| PAYE tax | £570.40 |
| Employee NIC | £134.55 |
| Employee pension | £33.88 |
| Net pay / bank payment | £1,412.55 |

The document's printed figures reconcile arithmetically:

- £2,500.00 − £308.21 − £25.41 − £15.00 = £2,151.38.
- £1,911.32 + £240.06 = £2,151.38.
- £570.40 + £134.55 + £33.88 = £738.83 deductions.
- £2,151.38 − £738.83 = £1,412.55 net pay.

**Validation boundary:** the source combines employer statutory costs into one figure and does not disclose the employer NI threshold/rate, levy allocation, pension basis, tax code, NI category, pension method, holiday-pay eligibility/treatment, or enough year-to-date payroll context to reproduce the calculations independently. The tax year is 2022/23, whereas the current engine is configured for 2026/27. Consequently, no PAYE, NI, pension, holiday entitlement, or umbrella-cost algorithm is marked as validated by this payslip. The automated fixture test checks only the four arithmetic identities above and the source date.

The salary/holiday split is recorded exactly as printed. It is not evidence that the £240.06 holiday line was calculated using the current 12.07% statutory method; that method was not in force for this 2022 payslip.


## Independent practitioner review

A structured review brief now exists at `docs/payroll-practitioner-review.md`. It defines the umbrella assignment reconciliation, employer NI and Apprenticeship Levy assumptions, PAYE, employee NI, pension, student-loan and end-to-end payroll checks, together with the separate holiday-pay handoff. No practitioner has been engaged and no external cost is authorised.

## Desk validation review — 12 December 2026

A source-and-guidance review of the assignment reconciliation, end-to-end take-home pipeline, PAYE, employee NI, pension, student-loan and holiday-pay modules has been recorded in [`docs/desk-validation-review-2026-12-12.md`](./desk-validation-review-2026-12-12.md). No confirmed arithmetic defect was identified in the inspected modules during this pass; this is not a declaration of complete payroll correctness.

The review confirms the UI's standard 2026/27 employer NI Secondary Threshold inputs of £96 weekly, £193 fortnightly, £385 four-weekly and £417 monthly, with a 15% standard employer rate. The non-weekly figures use statutory period equivalents and are not simply the weekly threshold multiplied by two or four.

It also records that the employer pension cost is a user-supplied percentage of gross employment pay, not a scheme-specific qualifying-earnings calculation, and that Apprenticeship Levy is a user-supplied assignment allocation rather than an employer annual levy calculation.

**New legal boundary:** Finance Act 2026 introduced joint and several liability rules for relevant umbrella-company PAYE liabilities from 6 April 2026. The calculator does not assess supply-chain compliance, determine the relevant liable agency/end client, or verify PAYE remittances. This changes liability in the labour supply chain; it is not an additional worker payroll deduction. See the desk review and HMRC's [current umbrella labour-supply-chain guidance](https://www.gov.uk/guidance/paye-rules-for-labour-supply-chains-that-include-umbrella-companies-from-6-april-2026).

The live HMRC umbrella and PAYE calculators remain unverified in this browser session because their interactive journeys were cookie/session blocked. Direct comparator runs, payroll-software comparisons, the remaining pension/holiday boundary checks and manual mobile/accessibility review remain open. No external certification or practitioner sign-off is claimed.


## NI threshold-boundary regression extension — 12 December 2026

- Commit [8fe64cb](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/8fe64cb9c23309609efc9af61c577efb7c6e4a1e) adds tests immediately below, at and above the primary threshold, and at/above the upper earnings limit, across weekly, fortnightly, four-weekly and monthly category A NI periods. It also tests rejection of an unsupported pay frequency.
- Expected boundary behaviour is derived directly from the published threshold table in `src/calculator/payroll/period-employee-ni.ts`: no main-rate earnings at/below the primary threshold; the 8% band begins above it; the 2% band begins above the upper earnings limit. This adds tests only; no NI calculation logic changed.
- CI for this commit: push run [49035124451](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035124451) and PR run [49035128769](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49035128769) were in progress at the time of this documentation update. Do not treat as passed until both complete successfully.


## Additional tax-code, NI and pension boundary tests — CI passed

The current branch includes the following focused regression additions:

- **PAYE tax codes:** tests cover D0, D1, 0T and the Welsh C-prefixed code path, including precedence of the Welsh prefix over a caller-supplied Scotland default. Scottish S-prefixed and numeric/L paths are also covered by existing tests. K codes and M/N/T suffixes remain unsupported and must not be represented as implemented.
- **Employee NI:** category A threshold tests cover immediately below, at and above the Primary Threshold and at/above the Upper Earnings Limit for weekly, fortnightly, four-weekly and monthly periods. Unsupported frequency rejection is also tested.
- **Workplace pension:** qualifying-earnings boundary tests cover below, at and above the lower limit and at/above the upper limit for all four supported pay frequencies. The tests isolate band arithmetic; they do not determine automatic-enrolment eligibility or scheme-specific pensionable pay.

The latest complete push CI [49036322283](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036322283) and PR CI [49036324245](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49036324245) both passed dependency audit, typecheck, unit tests, production build and desktop/mobile Playwright. The latest browser suite also passed the revised keyboard focus indicator assertion and automated axe checks. These are automated regression results, not external HMRC calculator outputs or payroll-practitioner certification.

The current code revision for these tests is [e8027f2](https://github.com/victorscbrown/uk-contractor-pay-checker/commit/e8027f2188380d89eeed87ae2ad3fbe9a527c960). No payroll calculation logic changed in the boundary-test additions.


## Cumulative PAYE periodisation — fortnightly and four-weekly

Two additional cumulative fixtures exercise the HMRC period mapping for non-monthly payrolls:

| Frequency and payday | Year-to-date gross | Cumulative free pay | Cumulative tax liability | Prior tax paid | Current-period PAYE |
|---|---:|---:|---:|---:|---:|
| Fortnightly, period 2 (tax week 4) | £6,000.00 | £967.68 | £1,432.80 | £716.40 | £716.40 |
| Four-weekly, period 2 (tax week 8) | £6,000.00 | £1,935.36 | £812.80 | £406.40 | £406.40 |

The expected values are independently derived from the 2026/27 1257L free-pay amounts, HMRC's cumulative period mapping and the published rUK tax bands. Taxable pay is rounded down to whole pounds before applying the periodised rate bands; tax is then rounded down to the penny. The official employer guide specifies week 2/week 4/week 6 etc. for fortnightly cumulative pay and week 4/week 8/week 12 etc. for four-weekly cumulative pay. See [HMRC's 2026/27 Employer Further Guide to PAYE](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions).

These are rule-derived regression fixtures, not outputs from HMRC's live calculator or a commercial payroll engine. They do not validate the extra 27th/14th payday handling, which remains unsupported.
