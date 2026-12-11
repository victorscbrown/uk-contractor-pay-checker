# Calculation methodology — Phase 1 foundation

## Scope implemented

The calculation foundation currently includes assignment reconciliation, PAYE income tax estimation, employee National Insurance, student-loan and pension estimators, period-level holiday pay, a leave-year entitlement ledger, a 52-week holiday-pay reference calculator, and holiday-pay integration into umbrella gross employment pay.

## Assignment reconciliation

The assignment pot is not employee gross pay. The engine solves:

Assignment income = umbrella margin + gross employment pay + employer NI + explicitly applicable levy allocation + employer pension cost.

Employer NI is calculated above the threshold supplied for the relevant period. The caller must supply the correct period threshold and category rate. Levy defaults to zero and is only applied when a verified allocation rate is explicitly provided. Employer pension cost is optional and separate from employee pension deductions.

The solver uses integer pence and binary search, returning the highest penny amount that does not exceed the assignment pot after employer-side costs.

## Holiday-pay integration

The new umbrella holiday integration combines assignment reconciliation and the holiday-pay estimator.

- Work pay supplied to the holiday estimator excludes holiday pay.
- When holiday is taken, the integration requires the 52-week reference history and derives an hourly average from eligible paid weeks.
- Rolled-up holiday pay is calculated as a separate item.
- Paid holiday or rolled-up holiday pay is a component of gross employment pay, not an amount added on top of the reconciled assignment gross.
- The integration rejects a result unless work pay plus holiday pay exactly equals reconciled gross employment pay. This is an anti-double-counting control.
- Taxable gross pay is the assignment's reconciled gross employment pay. Employer-side NI and other costs are already reflected in assignment reconciliation.

The average hourly rate is a calculation aid for the supplied leave-hours model. The caller remains responsible for supplying a legally correct reference period, week eligibility and normal remuneration. This is not a full statutory holiday-pay adjudication for every worker pattern.

## Annualised tax and NI

The annual tax and NI estimators are not a complete umbrella payslip engine. Payroll tax-code, pay-period, year-to-date and deduction modules exist separately and must be composed carefully for the relevant pay frequency and worker circumstances.

## Deliberate exclusions

The integrated calculation does not automatically determine worker status, holiday entitlement category, pay-week convention, payroll component eligibility, family-leave or sickness exclusions, carry-over, enhanced contractual leave, termination pay, or every PAYE/NI special case.

It does not yet represent a complete umbrella payslip. A public-facing result must clearly identify assumptions and limitations. Independent payroll specialist review and scenario validation are required before launch.
