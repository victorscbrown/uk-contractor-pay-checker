# Independent UK payroll practitioner review — scope and handoff

## Purpose and review status

This is a proposed, fixed-scope independent review of the UK Contractor Pay Checker 2026/27 umbrella PAYE estimator. It is a review brief, not evidence that a practitioner has been engaged or that the calculations are certified.

**Current status:** internal implementation and regression checks are complete for the scenarios listed below. Independent payroll-practitioner validation remains outstanding. No reviewer has been contacted and no fee has been incurred.

The reviewer should be a UK payroll professional with recent hands-on experience of umbrella payroll, PAYE, Class 1 National Insurance, workplace pensions, student-loan deductions and holiday pay for irregular-hours workers. The reviewer should identify their relevant experience and any conflicts or limits to the review.

## Product and calculation boundary

The product estimates what a UK contractor may take home from an umbrella assignment. The current MVP is limited to:
- 2026/27 tax-year rules.
- Umbrella employment / PAYE; not limited-company or outside-IR35 calculations.
- Weekly, fortnightly, four-weekly and monthly pay frequencies.
- England, Wales, Scotland and Northern Ireland PAYE jurisdiction selection.
- Client-side calculations; no payroll-provider integration, employee account or stored payslip history.
- Standard employee NI category A only.
- Supported PAYE codes and loan plans as documented in the calculator.

It is an estimator, not a payroll engine, tax determination, legal opinion, or substitute for an umbrella provider's payslip.

## Calculation areas requiring independent confirmation

### 1. Assignment-to-gross-pay reconciliation

Implementation: `src/calculator/assignment/reconcile.ts`

The assignment income is treated as the gross amount available to the umbrella, excluding VAT. The model deducts the umbrella margin and configured employer-side costs, then solves for gross employment pay in integer pence:
- Employer Class 1 NI using a user-supplied threshold and rate.
- Apprenticeship Levy only where an explicit allocation rate is supplied.
- Employer pension cost only where an explicit percentage is supplied.
- Umbrella margin.

**Reviewer to confirm:**
1. Whether the order and arithmetic reflect the way umbrella assignment income is converted into gross taxable employment pay.
2. Correct employer NI thresholds and rounding for each supported pay frequency, and whether the supplied threshold model is adequate for the intended standard category A cases.
3. Whether 15% employer NI should be the default assumption for the 2026/27 standard case, and how Employment Allowance, connected employers, special categories and other exemptions should be disclosed.
4. The circumstances in which Apprenticeship Levy should be included. It is charged at 0.5% of an employer's annual pay bill, offset by the £15,000 annual allowance (shared across connected employers). The effective threshold is generally a combined £3 million pay bill, subject to connected-entity and sector-specific rules. The current input is only an optional assignment-level allocation rate; it does not calculate the employer's annual levy liability or allowance, and it must not be treated as a universal 0.5% deduction for every worker. Confirm whether an allocated assignment-level percentage is a defensible user-supplied assumption.
5. Whether employer pension should be represented as a percentage of gross employment pay, a qualifying-earnings calculation, or a scheme-specific amount. Confirm when it is legitimately funded from the assignment pot.
6. The meaning and treatment of any unallocated penny balance after reconciliation.

**Required evidence:** at least two worked umbrella assignment examples, one with employer pension and/or levy and one without, showing assignment income, margin, each employer cost, gross employment pay and residual.

### 2. PAYE Income Tax

Implementation: `src/calculator/payroll/paye-income-tax.ts`

The estimator supports numeric standard tax codes with L suffix, BR, D0, D1, 0T and NT, including Scottish and Welsh prefixes. It includes cumulative and non-cumulative calculations, HMRC free-pay construction for supported numeric codes, whole-pound taxable-pay rounding and downward penny rounding. It deliberately rejects K codes and unsupported suffixes.

**Reviewer to confirm:**
1. Tax-code interpretation, free-pay calculation, cumulative allowance and band progression for all four pay frequencies.
2. Scottish band handling and Welsh / rest-of-UK treatment.
3. Cumulative reconciliation where earlier tax has been deducted, including period 1 and later periods.
4. Whether the model's four-weekly and fortnightly cumulative period mapping is correct for each period number.
5. Whether any supported tax-code path is incomplete or misleading, especially BR, D0, D1, 0T and NT.
6. The significance of omitted cases: K codes, M/N/T suffixes, week 53, prior-employer adjustments, tax-code notices and the regulatory deduction cap.

**Existing comparison coverage:**
- A published third-party 2026/27 monthly cumulative month-six PAYE example is reproduced by the estimator.
- A published £30,000 annual-pay example compares PAYE and employee NI across weekly, fortnightly, four-weekly and monthly frequencies.
- Scottish monthly non-cumulative examples at £3,000 and £15,000 have been compared with HMRC's published Scottish manual tax tables.
- HMRC's interactive PAYE and umbrella calculators have redirected to cookie-blocked session pages in the current validation attempts. No interactive HMRC result is claimed.

### 3. Employee National Insurance

Implementation: `src/calculator/payroll/period-employee-ni.ts`

The estimator calculates standard category A employee NI using 2026/27 thresholds and 8% / 2% rates. It supports the four regular pay frequencies and rounds percentage calculations to pence.

**Reviewer to confirm:**
1. Primary Threshold and Upper Earnings Limit for each pay frequency, including the four-weekly thresholds derived from the weekly thresholds.
2. Category A calculation and penny rounding for earnings below, within and above the main band.
3. Treatment of irregular/additional paydays, director annual method, deferment and special NI categories.
4. Whether NI-able pay should include all current umbrella payment elements in the intended product scope.

### 4. Employer National Insurance and Apprenticeship Levy

Employer costs are applied before gross employment pay is solved. They are not deducted again from employee gross pay.

**Reviewer to confirm:**
- Secondary Threshold and employer NI percentage for the relevant pay period.
- Whether the estimator should distinguish ordinary employer NI from Freeport / Investment Zone reliefs, under-21, apprentice and veteran categories.
- The Apprenticeship Levy threshold, connected-employer rules, annual-pay-bill basis and suitability of allocating levy as a percentage of a single assignment.

HMRC's 2026/27 guidance states the standard secondary threshold is £96 weekly / £417 monthly, the standard employer rate is 15%, and Apprenticeship Levy is 0.5% of annual pay bill offset by a £15,000 annual allowance. The allowance is shared across connected employers. The product currently exposes employer-cost assumptions rather than determining employer-level eligibility, allowance allocation or cumulative monthly levy liability.

### 5. Workplace pension

Implementation: `src/calculator/payroll/employee-pension.ts`

The estimator illustrates statutory qualifying earnings, default 5% employee / 3% employer contribution rates, and relief-at-source or net-pay tax treatment. The umbrella pipeline does not add the illustrative employer 3% again where employer pension cost has already been entered in assignment reconciliation.

**Reviewer to confirm:**
1. Correct qualifying-earnings bands and pay-period thresholds for 2026/27.
2. Distinction between the automatic-enrolment earnings trigger and the qualifying-earnings contribution band.
3. Whether the 5% / 3% default illustration is appropriate for the intended umbrella-worker audience.
4. How umbrella pension schemes commonly define pensionable pay and whether qualifying earnings is a safe default.
5. Relief-at-source and net-pay deduction treatment, including the tax effect for Scottish and higher-rate taxpayers.
6. Cumulative net-pay pension contribution history and the treatment of contribution changes.
7. How the assignment-side employer pension cost should be presented so users do not mistake it for a statutory minimum contribution calculated by the tool.

### 6. Student and postgraduate loans

Implementation: `src/calculator/payroll/student-loans.ts`

The estimator supports Plans 1, 2, 4 and 5, plus postgraduate loans, using NI-able earnings and the relevant period calculation / rounding method.

**Reviewer to confirm:**
- Thresholds and deduction rates for 2026/27.
- Weekly, fortnightly, four-weekly and monthly calculation methods and rounding.
- The rule that payroll deducts one undergraduate plan at a time, with postgraduate loan deductions potentially alongside it.
- Omitted special notices, protected-earnings restrictions, refunds and unusual pay arrangements.

### 7. Holiday entitlement and holiday pay

Detailed handoff: [Holiday-pay reference-period review](holiday-pay-practitioner-review.md).

The holiday-pay estimator includes Great Britain statutory accrual, eligible rolled-up holiday pay for irregular-hours / part-year workers, and an average-pay reference-period calculation. It has explicit scope restrictions and known gaps.

The practitioner should review HPR-01 to HPR-08 in the linked handoff, especially:
- Average hourly-rate numerator and hours denominator, including holiday-only weeks.
- Complete-week boundaries, the 104-week lookback and selection of up to 52 paid weeks.
- Eligibility of sickness, statutory family leave, unpaid weeks and holiday-only weeks.
- Normal remuneration and the gross payroll items to include.
- Holiday accrual and rolled-up holiday pay during protected absence.
- Great Britain annual-leave recordkeeping duties from 6 April 2026.
- Annual statutory caps, opening balances and variable working patterns.
- Northern Ireland exclusion; do not apply the Great Britain 12.07% / rolled-up method to Northern Ireland.

The reviewer should provide separate written conclusions for each HPR issue. Do not treat a general review of the PAYE calculation as sign-off of holiday pay.

### 8. End-to-end take-home composition

Implementation: `src/calculator/payroll/umbrella-take-home.ts`

The pipeline:
1. Reconciles assignment income to gross employment pay.
2. Integrates paid or rolled-up holiday pay within gross, where supplied.
3. Applies pension deductions and adjusts PAYE taxable pay for net-pay arrangements.
4. Calculates PAYE, employee NI and student loans on their respective earnings bases.
5. Derives net take-home by subtracting employee deductions from gross employment pay.
6. Reports employer NI, levy, employer pension cost and umbrella margin separately.

**Reviewer to confirm:** each deduction base, that employer costs are not deducted twice, that holiday pay is not added on top of gross, that pension relief methods are not mixed, and that all totals reconcile to a representative umbrella payslip.

## Existing end-to-end comparison fixture

The current regression suite checks the published £30,000 annual-pay comparison with standard 1257L / category A assumptions and no pension or student loan:

| Pay frequency | Gross per payday | PAYE | Employee NI | Net pay |
|---|---:|---:|---:|---:|
| Weekly | £576.92 | £67.00 | £26.79 | £483.13 |
| Fortnightly | £1,153.85 | £134.00 | £53.59 | £966.26 |
| Four-weekly | £2,307.69 | £268.00 | £107.18 | £1,932.51 |
| Monthly | £2,500.00 | £290.20 | £116.16 | £2,093.64 |

The figures reproduce the published AfterTaxSalary example for those exact rounded gross amounts. This is a third-party comparison, not HMRC certification or independent practitioner sign-off. The comparison source notes that annualised totals can differ slightly because of per-period rounding.

Other current validation evidence is catalogued in `docs/external-payroll-comparison-pack.md` and `docs/independent-payroll-benchmark.md`.

## Requested reviewer deliverables

Please provide a concise written report containing:

1. **Scope and competence:** reviewer name, relevant UK payroll experience, umbrella payroll experience and date of review.
2. **Method review:** confirm, qualify or reject each calculation area above.
3. **Independent worked fixtures:** inputs, statutory source/rule, intermediate steps, expected output and app output.
4. **Discrepancy register:** severity, affected module, scenario, expected result, app result, recommended correction and whether it is a legal or product-scope issue.
5. **Limitations:** cases that must remain excluded or explicitly labelled as estimates.
6. **Release recommendation:** pass, pass with conditions, or fail; identify any blocking defects.
7. **Holiday-pay decision:** separate response to HPR-01 through HPR-08.

At minimum, independently calculate:
- One weekly, one fortnightly, one four-weekly and one monthly PAYE / NI case.
- One cumulative PAYE case and one Scottish PAYE case.
- One umbrella assignment reconciliation with employer NI, umbrella margin and employer pension cost.
- One Apprenticeship Levy eligibility / non-eligibility example.
- One relief-at-source and one net-pay pension case.
- One student-loan and postgraduate-loan case.
- Three holiday-pay cases as specified in the linked HPR handoff.

The reviewer should use the statutory rules and their own calculation method, not merely rerun the website or copy the app's expected values.

## Release and commercial controls

- No reviewer has been contacted.
- No consultancy fee or other external cost is authorised by this brief.
- Obtain a proposed reviewer identity, scope, fee, turnaround and deliverables before any engagement.
- Any paid review requires explicit product-owner approval first.
- Do not merge PR #1 or deploy to production until the agreed release gate is satisfied.
- If a reviewer identifies a defect, reproduce it in a regression test, correct the implementation, rerun CI and update the comparison pack before release.

## Core authoritative references

- [HMRC — Rates and thresholds for employers 2026 to 2027](https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027)
- [HMRC — Employer further guide to PAYE and National Insurance contributions 2026 to 2027](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions)
- [HMRC — Apprenticeship Levy](https://www.gov.uk/guidance/pay-apprenticeship-levy)
- [HMRC — Apprenticeship Levy allowance and connected entities](https://www.gov.uk/government/publications/help-with-the-apprenticeship-levy-and-employment-allowance-connected-entities-gfc10/purpose-scope-and-background-part-1)
- [The Pensions Regulator — Automatic enrolment earnings thresholds](https://www.thepensionsregulator.gov.uk/en/employers/new-employers/earnings-thresholds)
- [GOV.UK — Holiday pay and entitlement reforms](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024)
- [Acas — Calculating holiday pay](https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay)
- [AfterTaxSalary — Fortnightly and Four-Weekly Pay After Tax 2026/27](https://aftertaxsalary.co.uk/fortnightly-pay-calculator) (third-party comparison only)
