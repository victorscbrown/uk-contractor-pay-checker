# Holiday pay estimator — 2026/27

## Purpose and legal scope

This module provides a period-level estimate for workers who legally qualify as either irregular-hours workers or part-year workers. It implements the statutory 12.07% accrual method for leave years beginning on or after 1 April 2024.

An umbrella or agency worker is not automatically an irregular-hours or part-year worker. Classification depends on the contract and actual working pattern. A fixed-hours worker does not become an irregular-hours worker merely because their shifts rotate.

## Supported treatments

### Accrue and pay when leave is taken

- Holiday hours accrue at 12.07% of hours worked in the pay period.
- The result is rounded to the nearest whole hour: below 30 minutes rounds down; 30 minutes or more rounds up.
- Accrued hours and their indicative value are tracked separately from current-period cash pay.
- When leave is taken, the caller supplies the applicable average holiday-pay hourly rate. The resulting holiday payment is reported as additional taxable gross pay for that period.
- The accrued-hours balance is reduced by the hours taken.

The accrued value uses the supplied current hourly rate only as an estimate. It is not a deduction from gross pay or an umbrella fee.

### Rolled-up holiday pay

- Available only to eligible irregular-hours and part-year workers for leave years beginning on or after 1 April 2024.
- Calculated at 12.07% of total pay for work done in the pay period.
- Paid at the same time as pay for work and reported separately on the payslip.
- The worker must still be able to take statutory leave. Rolled-up pay does not replace the right to take holiday.
- The module does not accrue a second holiday balance in rolled-up mode, preventing the same entitlement from being represented as both accrued pay and an additional rolled-up payment.

Employers must not use rolled-up holiday pay for regular-hours workers. Where rolled-up pay is not legally available, use an appropriate regular-hours holiday-pay calculation.

## Payroll integration and double-counting controls

The module returns additionalTaxableGrossPayPence separately. The payroll orchestrator should add this amount to gross taxable pay only when it is actually paid:

- Accrue-and-pay-when-taken: zero uplift in periods when no holiday is taken; holiday pay is added when leave is paid.
- Rolled-up: add the separately itemised 12.07% amount in each eligible pay period.

Do not deduct the accrued holiday value from employee gross pay as if it were an umbrella margin. Do not add rolled-up pay and a separate holiday payment for the same entitlement.

## Limitations

- Period-level statutory minimum estimate only; no full leave-year entitlement ledger or statutory 28-day cap enforcement.
- Does not calculate enhanced contractual leave, carry-over, termination payments, or the 52-week reference-period average itself.
- Does not model holiday accrual/pay during sickness or statutory family leave.
- Does not determine worker legal status, contract terms, or whether an umbrella's chosen arrangement is valid.
- Actual umbrella payroll may use a different contract-specific arrangement. Reconcile with the Key Information Document, assignment contract and payslip.
- Independent payroll/legal review remains required before public launch.

## Official references

- GOV.UK, Calculate holiday entitlement: https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement
- GOV.UK, Holiday pay: https://www.gov.uk/holiday-entitlement-rights/holiday-pay
- GOV.UK, Holiday pay and entitlement reforms: https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024
- Acas, Building up holiday for irregular-hours and part-year workers: https://www.acas.org.uk/irregular-hours-and-part-year-workers
- Acas, Rolled-up holiday pay: https://www.acas.org.uk/irregular-hours-and-part-year-workers/rolled-up-holiday-pay
