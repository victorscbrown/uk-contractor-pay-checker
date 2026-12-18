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

## Follow-up source checks — 12 December 2026

### Direct HMRC interactive comparisons

The official HMRC umbrella calculator and PAYE calculator landing pages are current for 2026/27. Their respective "Start now" journeys were followed during this review and both redirected to HMRC's session-blocked page, which states that browser cookies must be enabled before restarting. No interactive input/output result was available. This remains an access limitation, not a calculation pass.

- [HMRC umbrella calculator guidance](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) — updated 6 April 2026.
- [HMRC PAYE calculator guidance](https://www.gov.uk/guidance/work-out-an-employees-income-tax) — updated 6 April 2026.

### Holiday-pay source comparison

The current statutory guidance confirms:
- 12.07% accrual for qualifying irregular-hours and part-year workers for leave years beginning on or after 1 April 2024.
- Accrual rounded to the nearest hour, with 0.5 hour or more rounded up. The implementation's `Math.floor(raw + 0.5)` matches that threshold.
- Rolled-up holiday pay is restricted to eligible irregular-hours and part-year workers, paid alongside normal pay and separately identified.
- The 52-week holiday-pay reference period uses up to 52 qualifying paid weeks, reaching back no further than 104 weeks; sickness and statutory leave weeks are excluded.

The implementation contains regression cases for the 68-hour accrual example, 12.07% rolled-up calculation, half-hour rounding boundary, leave-year eligibility, 104-week window, excluded sickness/statutory-leave weeks, holiday-only paid weeks and exact assignment-to-gross reconciliation.

**Remaining boundary:** the average-pay module accepts caller-supplied week eligibility and normal-remuneration amounts. It does not decide whether a payment is legally normal remuneration, whether a week is excluded, or whether all relevant weeks have been supplied. Its hourly conversion is an estimator used to value leave expressed in hours; it is not a substitute for an employer's legal determination of the applicable week's pay. This must be explained in product scope and tested against representative payroll records before any claim of full holiday-pay compliance.

Official sources:
- [GOV.UK — holiday entitlement accrual](https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement).
- [GOV.UK — holiday pay and 52-week reference period](https://www.gov.uk/holiday-entitlement-rights/holiday-pay).
- [GOV.UK — holiday pay and entitlement reforms, sections 6.2–6.4](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024).
- [Acas — calculating holiday pay for irregular-hours and part-year workers](https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay).

### Current decision

No code change is justified by these source checks alone. The official calculator result capture remains blocked, and the holiday-pay data-classification boundary remains an explicit release limitation. These should be resolved through an accessible live comparator / controlled anonymised payroll fixtures and clear UI disclosure, not by inventing expected results.
