# Calculation methodology — Phase 1 foundation

## Scope implemented

This iteration implements three isolated calculation primitives for 2026/27:

1. Assignment reconciliation in integer pence.
2. Annualised employment Income Tax liability estimates for rUK and Scotland.
3. Annualised category A employee and employer Class 1 NI estimates.

## Assignment reconciliation

The assignment pot is not employee gross pay. The engine solves:

Assignment income = umbrella margin + gross employment pay + employer NI + explicitly applicable levy allocation + employer pension cost.

Employer NI is calculated above the threshold supplied for the relevant payroll period. The caller must supply the correct period threshold and category rate. Levy defaults to zero and is only applied when a verified allocation rate is explicitly provided. Employer pension cost is optional and separate from employee pension deductions.

The solver uses integer pence and binary search, so the returned gross employment pay is the highest penny amount that does not exceed the assignment pot after employer-side costs.

## Annualised tax and NI

Income Tax is estimated using annual statutory bands and the standard £12,570 Personal Allowance, including the £100,000 taper. Scotland uses Scottish non-savings employment income rates. Other UK jurisdictions use the rUK bands.

Employee NI category A and employer NI category A are annualised estimates. They are not payroll-period calculations.

## Deliberate exclusions

This is not yet a complete umbrella payslip engine. It does not calculate tax-code-specific PAYE, cumulative or week-1/month-1 operation, pay-period rounding, prior pay/tax, NI categories other than A, student loans, pension deductions, holiday pay, salary sacrifice, expenses, statutory payments, or multiple concurrent employments.

Do not combine the annual tax and NI estimates with a single assignment period and present the result as a guaranteed payslip. The next implementation stage must introduce explicit pay-period and tax-code models and independent payroll validation.
