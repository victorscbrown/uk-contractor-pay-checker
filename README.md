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

## Important limitations

The calculator must clearly distinguish an illustrative annualised estimate from an actual payslip calculation. Actual PAYE can depend on tax code, cumulative or non-cumulative operation, pay frequency, previous pay and tax in the tax year, and other circumstances. Do not present estimates as guaranteed take-home pay.

The engine is not considered production-ready until its outputs have been checked against authoritative HMRC guidance, payroll software or an independent payroll specialist, and a documented regression suite.

## Project status

Phase 1 is the calculation foundation: specification, source-backed 2026/27 rules, assignment reconciliation, payroll calculation modules, and automated tests. The repository is being established from an empty initial state.
