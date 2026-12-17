# Umbrella take-home calculation pipeline

## Purpose

The umbrella take-home pipeline composes the existing 2026/27 assignment and payroll estimators into one indicative calculation. It is the first end-to-end calculation layer for the UK Contractor Pay Checker; it is not a certified payroll engine or a complete payslip simulator.

## Calculation sequence

1. Reconcile gross assignment income, excluding VAT, against the umbrella margin and employer-side costs.
2. If holiday pay is supplied, integrate it into the reconciled gross. Work pay plus paid or rolled-up holiday pay must equal gross employment pay exactly.
3. Calculate employee pension contributions using the statutory qualifying-earnings band as an illustration.
4. Calculate PAYE Income Tax using the selected tax code, jurisdiction, pay frequency and cumulative/non-cumulative basis.
5. Calculate standard category A employee Class 1 NI on gross NI-able employment pay.
6. Calculate one student-loan plan and, optionally, a postgraduate loan on gross NI-able employment pay.
7. Subtract employee PAYE, NI, pension payroll deduction and loan deductions from gross employment pay to derive estimated net take-home.

## Pension tax treatment

- **Relief at source:** the employee's net payroll contribution is deducted after PAYE. The pension provider claims basic-rate relief separately. The estimator does not deduct the gross contribution again.
- **Net pay:** the gross employee contribution reduces the pay passed to the PAYE estimator. For cumulative calculations, the caller must supply cumulative gross pension contributions to date so year-to-date taxable pay can be reconstructed.
- Employer pension cost is an assignment-side cost. The calculator supplies the pay period's statutory qualifying-earnings band, so the employer rate (default 3%, the auto-enrolment minimum) is applied to qualifying earnings, the same basis as the employee contribution. Without a band, the reconciliation module applies the rate to total gross pay. It is included in assignment reconciliation before gross employment pay is derived.
- The pension estimator's illustrative employer contribution is set to zero in this pipeline because employer pension cost is already reconciled on the assignment side. This avoids inventing a second employer contribution or double counting it. Do not assume the assignment-side percentage and the pension estimator's illustrative 3% are interchangeable.

## Earnings bases

- PAYE uses gross employment pay, reduced by gross employee pension contributions only for a net-pay arrangement.
- Employee NI uses gross employment pay. Only NI category A is supported.
- Student and postgraduate loans use gross NI-able employment pay.
- Accrued holiday value is not a payroll deduction. Holiday pay enters gross only when paid, or as eligible separately itemised rolled-up holiday pay.

## Employer-side costs

Employer NI, any explicitly allocated Apprenticeship Levy, employer pension cost and umbrella margin are deducted from assignment funds before gross employment pay is derived. They are reported separately and are not deducted again from employee gross pay.

## Cumulative PAYE inputs in the application

For a later pay period, the UI asks for the year-to-date gross employment pay and (for a net-pay pension) gross pension contributions shown on the previous payslip, before the current pay period. The application adds the current period's estimated gross employment pay and pension contribution to construct the inclusive year-to-date figures required by the payroll calculation API. Income Tax already paid remains the amount deducted before the current payday. The underlying payroll API continues to receive inclusive year-to-date totals.

## Important limitations

- Indicative 2026/27 rules only. PAYE does not reproduce every HMRC table, tax-code adjustment, week-53 case or payroll edge case. Numeric tax-code suffixes other than L are rejected rather than interpreted.
- Standard NI category A only; no directors, deferment, category-specific rates, salary sacrifice or irregular/additional periods.
- Pension uses statutory qualifying earnings and illustrative contribution rates for the employee contribution estimate. Scheme-specific pensionable pay, auto-enrolment eligibility, salary sacrifice, higher-rate relief and annual allowance are not assessed. The assignment-side employer pension cost uses the same qualifying-earnings band and is reconciled before gross employment pay.
- Student loans support Plans 1, 2, 4 and 5 plus postgraduate loans. Special notices, protected-earnings restrictions and attachment orders are excluded.
- Holiday pay depends on correct worker classification and payroll records. The caller remains responsible for eligibility, normal remuneration and statutory protections.
- Umbrella-specific deductions such as attachment orders, expenses, salary advances, insurance, benefits, statutory payments and other adjustments are not included.
- The calculator does not provide financial, tax, employment or legal advice. Actual payslips and take-home pay depend on the umbrella provider's payroll configuration and the worker's circumstances.

## API

Use `calculateUmbrellaTakeHome(input)` from `src/calculator/payroll/umbrella-take-home.ts`. All monetary inputs and outputs are integer pence. Use the relevant module-level interfaces for assignment, holiday and payroll inputs.
