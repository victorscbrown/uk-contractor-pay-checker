# UK Contractor Pay Checker

> Before you accept a contract, know what you will actually take home.

A UK-focused contractor take-home pay estimator. The initial release is scoped to umbrella PAYE assignments for the 2026/27 tax year and is intended to support planning, not replace an umbrella company's payroll calculation or personal tax advice.

## Product scope

- All UK contractor specialisms: IT, engineering, construction, project management, finance, healthcare, procurement, HR, consulting and more.
- Umbrella PAYE calculations only in the MVP.
- England, Wales, Northern Ireland and Scotland tax jurisdictions.
- Assignment reconciliation separated from employee payroll deductions.
- No mandatory account and no database required for the core calculator.
- Calculation inputs are intended to remain in the browser and must not be sent to analytics or advertising services.

## Calculation principles

The assignment rate is not the same as gross taxable employment pay. The engine must first reconcile assignment income against the umbrella margin and applicable employer-side costs (including employer National Insurance, any applicable Apprenticeship Levy allocation and employer pension costs). It must then calculate employee-side PAYE, employee National Insurance, pension, student loan and other deductions.

Employer-side costs must not be presented as deductions from employee gross pay. Holiday pay must be modelled as an employment entitlement and a cash-flow/timing treatment, not as an umbrella fee.

## Engineering approach

- React, TypeScript and Vite for the application.
- Pure TypeScript calculation modules, independent of the UI.
- Versioned, effective-dated tax and payroll rule sets.
- Decimal-safe monetary arithmetic and explicit rounding rules.
- Unit, integration and browser-level regression tests.
- Static-first deployment; hosting provider to be selected after a deployment proof of concept.

## Phase 1 status

The `phase-1-calculation-foundation` branch contains the initial calculation modules, tax-rule baseline, documentation, regression tests and a GitHub Actions workflow. The current implementation covers assignment reconciliation and annualised 2026/27 Income Tax and category A National Insurance estimates only.

It is **not yet a complete umbrella payslip calculator**. Pay-period PAYE, tax codes, student loans, employee pension deductions, holiday pay and independent payroll validation remain outstanding. See `docs/calculation-methodology.md` and `docs/assumptions-and-limitations.md`.

