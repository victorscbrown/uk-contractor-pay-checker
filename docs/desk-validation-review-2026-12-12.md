# Desk validation review — 12 December 2026

## Status

This is an internal source-and-guidance review of the 2026/27 umbrella take-home estimator. It is not a payroll audit, legal opinion, HMRC certification or practitioner sign-off. No code or production deployment is changed by this review note.

## Scope inspected

The review inspected the assignment reconciliation, end-to-end take-home pipeline, PAYE, employee NI, pension, student-loan, holiday-pay and holiday-reference-period modules, together with their existing regression tests and the validation / limitations documents.

## Findings

### 1. Assignment-to-gross-pay reconciliation

- The engine works in integer pence and solves for gross employment pay by binary search, so employer costs are included once and the residual remains explicit.
- The UI uses the 2026/27 standard employer NI Secondary Thresholds: £96 weekly, £193 fortnightly, £385 four-weekly and £417 monthly, with the standard 15% category A employer rate.
- The fortnightly and four-weekly thresholds are not simply the weekly threshold multiplied by two or four; the statutory non-weekly period equivalents are rounded up. These UI values agree with published 2026/27 payroll reference tables.
- The model does not determine Employment Allowance eligibility, employer-specific NI reliefs or non-standard NI categories. These must remain explicit limitations.
- Apprenticeship Levy is an optional assignment-level allocation input, not an employer annual levy calculation. It does not calculate the employer's annual pay bill, connected-employer allowance sharing or cumulative liability.
- Employer pension cost is an explicit percentage of gross employment pay. It is not a scheme-specific qualifying-earnings calculation and must not be described as an automatic-enrolment minimum by default.

### 2. Employee payroll deductions

- The integrated pipeline applies PAYE, category A employee NI, an undergraduate student-loan plan and optional postgraduate loan to their documented earnings bases.
- Net-pay pension contributions reduce PAYE taxable pay; relief-at-source contributions are treated as a net payroll deduction, with basic-rate relief shown separately.
- The pipeline keeps employer costs outside employee deductions and does not add the employer pension contribution twice.
- The supported PAYE and NI paths remain estimators, not a complete payroll engine. Known exclusions include special tax codes, additional payroll periods, non-category-A NI, director calculations, deferment, attachment orders and scheme-specific pension rules.

### 3. Holiday pay

- Rolled-up holiday pay is limited in code to irregular-hours and part-year worker categories and leave years beginning on or after 1 April 2024.
- The current 12.07% rolled-up calculation follows the GOV.UK intermediate rounding sequence: divide total pay by 100, round to the nearest penny, multiply by 12.07, then round to the nearest penny.
- The reference-period module validates dates, complete-week boundaries and the 104-week window, and selects up to 52 eligible paid weeks. It relies on caller-supplied eligibility and remuneration classification; it cannot infer whether a worker is legally an irregular-hours / part-year worker or whether each pay component is normal remuneration.
- The holiday estimator is not a leave-year ledger and does not implement all protected-absence accrual/payment, carry-over, contractual enhancement or termination rules. The existing holiday-pay handoff records these limitations and the specific unresolved decisions.

### 4. Umbrella labour-supply-chain rules effective 6 April 2026

Finance Act 2026 inserted Chapter 11 into Part 2 of ITEPA 2003. HMRC's current guidance says the agency with the contract to supply workers to the end client is generally jointly and severally liable with the umbrella company for relevant PAYE liabilities; where no agency is involved, the end client may be the relevant party. Connected and overseas supply-chain arrangements have additional rules.

This is a supply-chain liability and compliance issue, not an extra worker payroll deduction. The calculator estimates worker gross and net pay; it does not determine whether a chain meets the statutory definition, identify the relevant liable party, verify PAYE remittances or assess umbrella-company compliance. It must not imply that it performs those checks.

Official references:
- HMRC, [PAYE rules for labour supply chains that include umbrella companies from 6 April 2026](https://www.gov.uk/guidance/paye-rules-for-labour-supply-chains-that-include-umbrella-companies-from-6-april-2026).
- HMRC Employment Status Manual, [ESM2420 — joint and several liability](https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm2420).
- HMRC Employment Status Manual, [ESM2425 — relevant-party examples](https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm2425).
- Finance Act 2026, [section 24](https://www.legislation.gov.uk/ukpga/2026/11/section/24).

## Outcome of this review pass

No confirmed arithmetic defect was identified in the inspected modules during this pass. This is not a declaration that the engine is fully correct: source inspection and selected regression cases cannot establish complete payroll accuracy.

The following checks remain open before any release decision:
1. Capture an actual HMRC umbrella calculator result for identical standard assignment inputs when a working session is available.
2. Capture direct PAYE and employee NI comparator outputs for weekly, fortnightly, four-weekly and monthly cases, including cumulative cases.
3. Run a controlled independent payroll-software comparison for pension and student-loan deductions, not just the existing published examples.
4. Resolve the product's explicit policy for employer pension and levy assumptions, including how the UI explains user-supplied rates.
5. Complete a targeted review of the holiday reference-period and protected-absence boundaries, especially where the user's worker classification or payroll records are uncertain.
6. Complete manual visual and accessibility review on real mobile devices / viewports; automated browser tests do not replace that inspection.

## Release boundary

Until the open checks are closed or explicitly accepted as product limitations, the product should be described as an indicative planning estimator. It should not be described as HMRC-approved, payroll-certified, guaranteed net pay or a replacement for an umbrella reconciliation statement / payslip.
