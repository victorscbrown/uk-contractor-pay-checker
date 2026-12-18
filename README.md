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
- Static-first deployment; Cloudflare Pages preview deployment is configured; production release remains subject to approval and outstanding checks.

## Current development status

The `holiday-pay-review` release-candidate branch builds on `phase-1-calculation-foundation` and contains the 2026/27 calculation engine, integrated umbrella take-home pipeline, pay-period PAYE, category A employee NI, student and postgraduate loans, employee pension estimates, holiday-pay components, regression tests and a responsive React interface. The branch has passed both push and pull-request CI at commit `d7044a6` (118 unit tests, 33 browser tests passed with 5 intentional duplicate skips, typecheck, build and dependency audit); Cloudflare confirmed a successful preview deployment for that exact commit at https://c233988b.uk-contractor-pay-checker.pages.dev. The pull request remains draft and unmerged, and production has not been changed.

The interface estimates day-rate contracts using average pay periods and exposes an indicative holiday-pay workflow for qualifying irregular-hours and part-year workers. It does not maintain a persistent leave-year ledger or calculate every statutory absence, carry-over, contractual enhancement or payroll edge case. PAYE and pension outputs remain indicative and are supported by the project's documented internal statutory-rule validation and regression evidence. The product owner has decided not to commission an external payroll practitioner review; this is not an HMRC certification or a guarantee of an umbrella provider's payslip. Automated desktop and mobile browser interaction checks now run in CI; these do not replace manual accessibility checks or the remaining hosting and operational release checks.

See `docs/payroll-validation-matrix.md`, `docs/umbrella-take-home-pipeline.md` and `docs/assumptions-and-limitations.md` for current coverage and limitations.

