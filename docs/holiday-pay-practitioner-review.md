# Holiday-pay reference-period review — practitioner handoff

## Review status

**Code inspection completed; independent payroll/legal validation outstanding.** This document records the current implementation, the guidance reviewed and the specific decisions a UK payroll practitioner must confirm. No calculation rule has been changed as a result of this desk review.

## Current implementation inspected

Files reviewed:
- `src/calculator/payroll/holiday-pay-average.ts`
- `tests/holiday-pay-average.test.ts`
- `src/calculator/payroll/holiday-pay.ts`
- `docs/holiday-pay-estimator.md`
- `docs/external-payroll-comparison-pack.md`

The reference-period function currently:
1. Accepts weekly records with an ISO week-ending date, remuneration in integer pence, hours worked and a caller-supplied eligibility flag.
2. Validates a selected week-ending weekday (Saturday by default), rejects duplicate dates and rows not aligned to that weekday, anchors the reference window to the last complete pay week before the holiday starts, and rejects dates outside the 104 complete weeks ending on or before that boundary. It also validates money and hours.
3. Selects the latest 52 records marked eligible with remuneration greater than zero.
4. Calculates average weekly remuneration as total selected remuneration divided by selected week count.
5. Calculates average hourly rate as total selected remuneration divided by total selected hours worked.
6. Returns no hourly rate when selected hours total zero; it does not itself decide a fair rate in that case.

The UI CSV convention asks for `weekEndingDate,normalRemunerationGBP,hoursWorked,eligible`. The remuneration field is intended to include holiday pay and other legally relevant normal remuneration. Hours are hours actually worked, not holiday hours taken.

## Findings from current official guidance

- GOV.UK says irregular-hours and part-year workers' holiday pay is based on average pay over the previous 52 weeks in which they were paid, with a maximum 104-week lookback. It also says a week is normally Sunday to Saturday, unless a different 7-day period is how the worker's pay is calculated: https://www.gov.uk/holiday-entitlement-rights/holiday-pay
- GOV.UK's 2024 reform guidance says the reference period uses complete weeks, excludes weeks with no pay and weeks with sickness or statutory leave, and uses up to 52 paid weeks within the 104 complete-week limit. Its detailed example describes the most recent whole week ending Saturday, subject to a different pay-week convention: https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024
- Acas's current irregular-hours / part-year guidance says holiday pay received during the 52-week reference period is included, including holiday taken for part or all of a week. It also says earlier weeks should replace weeks with no pay, reduced statutory sick pay or reduced statutory family-leave pay: https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay
- Acas says normal remuneration can include task-linked commission, status-related payments and regular overtime: https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay

These sources support including relevant holiday pay in the reference-period remuneration for irregular-hours and part-year workers. They do not, by themselves, settle every data-mapping question for an umbrella worker with variable assignment hours and potentially holiday-only weeks.

## Practitioner decisions required — do not silently assume

### HPR-01 — hourly-rate numerator and denominator
The current implementation divides all selected remuneration (including holiday pay where supplied) by the sum of hours actually worked in those selected weeks.

**Desk-review finding (11 December 2026; not independent practitioner sign-off):** the detailed GOV.UK guidance distinguishes workers without regular working hours from workers with regular hours but variable pay. For workers without regular hours, it says holiday pay is included in the reference-period calculation, including a week where holiday pay is the only pay received; for regular-hours workers with variable pay, holiday weeks are excluded from the hourly-rate calculation. Acas's current guidance for irregular-hours and part-year workers also says holiday pay in the reference period is included, whether leave covered part or all of a week. Regulation 16(1A) of the Working Time Regulations 1998 defines the hourly rate as average week's pay divided by average hours worked in the weeks used to calculate that pay. On that basis, aggregating qualifying remuneration and dividing by actual hours worked is mathematically consistent for the intended no-normal-hours population: a holiday-only week contributes its qualifying pay to the numerator and zero actual hours to the denominator.

A regression fixture now covers 50 weeks at £700 / 35 hours, one variable week at £600 / 30 hours, and one holiday-only week at £700 / zero hours. It produces £36,300 total remuneration, 1,780 actual hours and an average hourly rate of £20.39. This supports the arithmetic implementation, but does not determine whether a particular umbrella worker has no normal working hours or whether every payroll item is qualifying remuneration. No legal or payroll specialist sign-off is claimed.

Sources: [GOV.UK detailed guidance, section 14](https://www.gov.uk/government/publications/calculating-holiday-pay-for-workers-without-fixed-hours-or-pay/calculating-holiday-pay-for-workers-without-fixed-hours-or-pay--2); [Acas guidance](https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay); [Working Time Regulations 1998, regulation 16](https://www.legislation.gov.uk/uksi/1998/1833/regulation/16).

Required reviewer output:
- Confirm or reject `total qualifying remuneration / total hours actually worked` as the hourly-rate formula.
- Explain treatment of holiday pay in full-week and part-week holiday records.
- Provide a worked fixture with at least one holiday-only week and one variable-hours week.

### HPR-02 — complete-week boundaries
The code now asks for a week-ending weekday (Saturday by default), checks each row against that weekday and calculates the 104-week window from the last complete pay week before the holiday. It still cannot prove that a CSV row contains a complete and accurate payroll week.

Required reviewer output:
- Confirm the default Sunday–Saturday convention and the permitted alternative convention.
- Review the implemented week-ending weekday selector and confirm the chosen definition of the last complete week.
- Confirm the implemented boundary: 104 complete weeks ending on or before the last selected weekday before the first holiday day.

### HPR-03 — eligibility classification
The caller supplies a Boolean `eligible` value. The calculation cannot determine whether a week includes sickness, statutory leave, no pay, reduced statutory pay or other excluded circumstances.

Required reviewer output:
- Supply a classification table for normal pay, holiday pay, SSP, statutory family-leave pay, unpaid leave and mixed weeks.
- Confirm when earlier paid weeks must replace an ineligible week.
- Confirm the approach where fewer than 52 paid weeks exist or no usable pay/hour history exists; the current code correctly avoids returning a zero hourly rate but requires a separate fair-pay assessment.

### HPR-04 — normal remuneration scope
The current module accepts a single caller-classified remuneration total. It does not classify commission, overtime, allowances, bonuses, expenses, pension or other payroll elements.

Required reviewer output:
- Confirm included and excluded pay elements for the product's intended statutory holiday-pay scope.
- Provide examples for regular overtime, commission, status-related allowances and discretionary/annual bonuses.

## Code-level limitations confirmed

- Enforced week-ending weekday and complete-week date boundary; no independent proof that the submitted payroll data itself covers a complete week.
- No payroll-item classification or source payslip reconciliation.
- No persisted 52-week history or leave-year ledger.
- No automated worker-status determination.
- No full handling of sickness/family-leave protections, carry-over, enhanced contractual leave, termination or all statutory edge cases.
- No automatic fair-pay calculation when the reference data is absent or insufficient.
- The calculator is not an employer's statutory holiday-pay or annual-leave recordkeeping system.

## Recommended acceptance gate

Do not describe this holiday-pay workflow as independently validated or payroll-grade until:
1. A UK payroll practitioner signs off HPR-01 to HPR-04 in writing.
2. At least three independently calculated fixtures are supplied: ordinary variable-hours history, mixed holiday/work weeks, and a holiday-only week.
3. Week-boundary and 104-week selection tests match the practitioner's confirmed convention.
4. Any resulting calculation changes have regression tests and a fresh passing CI run.
5. The product UI clearly labels the result as an estimate and exposes unresolved assumptions.

## Sources reviewed

- GOV.UK — Holiday pay: https://www.gov.uk/holiday-entitlement-rights/holiday-pay
- GOV.UK — Holiday pay and entitlement reforms from 1 January 2024: https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024
- Acas — Calculating holiday pay: https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay
- Acas — Holiday pay for irregular-hours and part-year workers: https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay
