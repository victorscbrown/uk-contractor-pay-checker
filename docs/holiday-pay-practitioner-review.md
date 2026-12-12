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

**Desk-review finding (11 December 2026; not independent practitioner sign-off):** GOV.UK's current 2024 reform guidance and Acas both describe the reference period as starting from the last complete pay week ending on or before the first day of leave. The usual week is Sunday–Saturday; a different seven-day week is appropriate where the worker is paid weekly on that different week-ending day. A week that is not complete because leave starts on its ending day must not be treated as the prior complete working week. The implementation's "day before holiday, then previous selected week-ending day" approach is consistent with that rule. Its 104-week range is inclusive of the latest complete week and the 103 preceding complete weeks.

Regression coverage now checks the Saturday default, a Friday alternative, a holiday beginning on the selected week-ending day, the exact earliest permitted 104-week boundary and rejection of the preceding week. The code still cannot prove that the CSV rows are complete, contiguous or accurate.

Sources: [GOV.UK 2024 reforms, section 6.3](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024); [Acas week definition](https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay).

Required reviewer output:
- Confirm the worker's actual weekly payroll period and the chosen week-ending day.
- Confirm that the reference period begins at the last complete pay week before leave, including when leave begins on the normal week-ending day.
- Confirm the inclusive 104-complete-week boundary and that the supplied source records represent complete weeks.

### HPR-03 — eligibility classification

**Desk-review finding (11 December 2026; not independent practitioner sign-off):** GOV.UK says the reference period excludes weeks with no pay and weeks in which the worker was on sickness or statutory leave; Acas also identifies weeks with reduced SSP or statutory family-leave pay as weeks to replace with earlier weeks. A holiday week is different for irregular-hours and part-year workers: holiday pay received in the reference period is included, including where it is the only pay in the week. The UI now instructs users to mark the whole sickness/statutory-leave week ineligible, even where statutory pay was received, and to retain a qualifying holiday-only week as eligible.

A regression test now verifies that paid sickness/statutory-pay weeks and an unpaid week are skipped, and that earlier qualifying weeks are selected to reach 52 where available. The code still trusts the caller's eligibility flag and cannot determine from payroll data whether a week legally qualifies.

Sources: [GOV.UK 2024 reforms, sections 6.3–6.4](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024); [Acas holiday-pay guidance](https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay).

Required reviewer output:
- Confirm classification for normal work pay, holiday pay, SSP, statutory family-leave pay, unpaid weeks and mixed work/absence weeks.
- Confirm the exclusion of an entire week where any sickness or statutory family leave occurs, and the replacement sequence.
- Confirm the approach where fewer than 52 qualifying paid weeks exist or no usable pay/hour history exists; no automatic fair-pay assessment is currently implemented.

### HPR-04 — normal remuneration scope

**Desk-review finding (11 December 2026; not independent practitioner sign-off):** Acas and GOV.UK identify task-linked commission, payments linked to professional/personal status (such as seniority or qualifications) and other payments such as overtime where regularly paid during the preceding 52 weeks as relevant components of normal remuneration. Bonus treatment depends on its nature. For irregular-hours and part-year workers using the 52-week method, GOV.UK states statutory holiday pay is based on the worker's total pay over the reference period. The implementation accepts a single caller-classified weekly remuneration total; it does not classify payslip components. The UI now makes clear that gross pay before employee deductions is required and that statutory payments, reimbursements and uncertain bonus/allowance items must not be included as normal remuneration without correct classification.

Sources: [GOV.UK 2024 reforms, sections 6.1 and 6.3](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024); [Acas holiday-pay guidance](https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay).

Required reviewer output:
- Confirm the qualifying gross pay elements for the umbrella worker population and the appropriate treatment of each element.
- Supply examples for task-linked commission, regular overtime, status-related allowances, bonuses, expenses and reimbursements.
- Confirm the correct payroll source figure to use where umbrella payslips separate gross employment pay, holiday pay, employer costs and other deductions.

### HPR-05 — accrual and holiday pay during sickness or statutory family leave

**Desk-review finding (11 December 2026):** the current calculation path is based on hours worked in the current pay period and does not implement the special accrual and payment rules that apply during sickness or statutory family leave. This is a material limitation, not a cosmetic warning.

For statutory leave accrual during protected absence, GOV.UK describes a separate calculation: use the 52-week period before the absence began; exclude weeks in which the worker was on sickness or statutory family leave for any amount of time; include weeks not worked for other reasons; and shorten the period where the worker has fewer than 52 weeks' service. GOV.UK suggests dividing total hours worked by 46.4 where the worker has taken the full 5.6 weeks of annual leave in the previous year, but says the divisor may need to change where less leave was taken or employment is shorter. That average weekly-hours figure is then multiplied by 12.07% to derive leave accrued per week of absence. Repeated periods of protected absence may require looking back up to 104 weeks and recalculating for each period.

For rolled-up holiday pay, GOV.UK says a worker who goes off sick or takes maternity/family-related leave should receive an amount based on average total earnings in each pay period during the 52-week relevant period. Acas similarly says the worker must receive the average rolled-up holiday-pay amount during the protected absence; where the method was used for less than 52 weeks, or employment is shorter, the shorter relevant period applies. The current calculator does not calculate either mechanism.

The UI and calculation warnings have been updated to disclose this exclusion. No substitute amount is estimated. The product must not imply that the current-period 12.07% hours-worked calculation covers leave accrued or paid during protected absence.

Sources: [GOV.UK 2024 reforms, section 3.3](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024); [Acas, rolled-up holiday pay when off sick or on statutory leave](https://www.acas.org.uk/irregular-hours-and-part-year-workers/rolled-up-holiday-pay); [Working Time Regulations 1998, regulations 15E and 16A](https://www.legislation.gov.uk/uksi/1998/1833/part/II).

Required reviewer output:
- Confirm the correct average-hours lookback and accrual treatment during sickness and each relevant category of statutory leave.
- Confirm the correct holiday-pay payment for workers using rolled-up holiday pay during protected absence, including the relevant-period boundary and shorter employment histories.
- Provide worked examples for sickness, family leave and a worker whose rolled-up method started less than 52 weeks before the absence.

### HPR-06 — Great Britain annual-leave recordkeeping from 6 April 2026

**Desk-review finding (11 December 2026):** regulation 16B of the Working Time Regulations 1998, inserted by section 35 of the Employment Rights Act 2025 and in force from 6 April 2026, requires employers to keep records adequate to show compliance with specified annual-leave entitlement and pay duties and to retain them for six years from the date made. Acas's practical guidance identifies records such as leave taken, carry-over, holiday pay, payments in lieu and the components included in holiday pay. The current application has no persistent leave-year ledger or record-retention facility. It must be described as a calculator/estimator, not an employer's statutory recordkeeping solution.

The UI and estimator documentation now disclose the six-year duty and state that employers must retain their own adequate records. This does not make the application compliant with regulation 16B and no recordkeeping feature is claimed.

Sources: [Employment Rights Act 2025, section 35, in force 6 April 2026](https://www.legislation.gov.uk/ukpga/2025/36/section/35/2026-04-06); [Working Time Regulations 1998, regulation 16B](https://www.legislation.gov.uk/uksi/1998/1833/regulation/16B); [Acas, keeping holiday records](https://www.acas.org.uk/checking-holiday-entitlement/keeping-records).

Required reviewer/product output:
- Confirm which party in the umbrella employment chain is the employer responsible for each record.
- Define the minimum evidence set for leave entitlement, leave taken, carry-over, holiday-pay amounts and pay components.
- Keep a six-year retention requirement out of scope for this calculator unless a separate recordkeeping product and privacy/security design are approved.

### HPR-07 — statutory annual cap and current UI integration

**Updated desk-review finding (12 December 2026; not independent practitioner sign-off):** the capped entitlement helper is now integrated into the live holiday-pay calculation path. `holiday-pay.ts` calls `calculateHolidayEntitlement` when a statutory cap is supplied. The UI collects three distinct opening inputs: available holiday balance, total accrued entitlement (including leave already taken), and the statutory annual cap in hours. The calculator applies the cap to new accrual; leave taken reduces available hours but does not reduce total accrued entitlement. The cap is not inferred from days worked per week or a presumed five-day pattern.

The UI requires the user to supply the cap and opening total accrued balance. The supplied cap must correctly reflect the worker's 5.6-week statutory entitlement and 28-day maximum where applicable, converted to hours for the worker's actual working pattern. The software validates arithmetic and balance consistency, but it cannot verify that the user's cap is legally or factually correct.

This is still a period-level estimator, not a persistent leave-year ledger. It does not calculate carry-over, contractual enhancements, termination adjustments, pattern changes or protected-absence accrual. The closing balance is only reliable if the opening balances and cap supplied by the user are accurate and complete.

Sources: [GOV.UK 2024 reforms, statutory entitlement and 28-day cap](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024); [Acas, building up holiday](https://www.acas.org.uk/irregular-hours-and-part-year-workers).

Required reviewer output:
- Confirm the correct conversion of the 5.6-week entitlement and 28-day maximum to hours for the relevant worker patterns, including variable patterns.
- Confirm the treatment of leave taken, opening available hours and total accrued entitlement, including any carried-over or enhanced contractual leave.
- Confirm how the cap should be recalculated if the worker's contractual working pattern changes during the leave year.
- Confirm whether the calculator's user-supplied cap and opening-balance controls are sufficient for the intended estimator scope; do not treat this as a complete leave-year ledger.


### HPR-08 — jurisdiction scope: Great Britain versus Northern Ireland

**Desk-review finding (12 December 2026; not independent practitioner sign-off):** the 12.07% accrual method, 52-week reference period and permitted rolled-up holiday-pay method implemented here are the Great Britain framework under the Working Time Regulations 1998. They must not be applied to Northern Ireland. Northern Ireland has separate Working Time Regulations (Northern Ireland) 2016. Current nidirect guidance describes a 12-week reference period for variable pay and states that rolled-up holiday pay is not lawful. The 2024 Northern Ireland amendments address carry-over and related holiday-pay provisions; they do not make the Great Britain rolled-up holiday-pay option available.

The calculator's tax jurisdiction selector includes Northern Ireland. The holiday-pay UI now warns that its estimator is Great Britain only, and calculation is blocked if Northern Ireland is selected while holiday-pay treatment is enabled. The umbrella PAYE estimate remains available for Northern Ireland when holiday-pay treatment is switched off. This is a protective scope restriction, not a Northern Ireland holiday-pay calculation.

Sources: [nidirect, Taking your holidays](https://www.nidirect.gov.uk/articles/taking-your-holidays); [Working Time Regulations (Northern Ireland) 2016](https://www.legislation.gov.uk/nisr/2016/49); [Working Time (Amendment) Regulations (Northern Ireland) 2024](https://www.legislation.gov.uk/nisr/2024/153); [GOV.UK, Great Britain holiday-pay reforms](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024).

Required reviewer output:
- Confirm the current Northern Ireland reference-period and holiday-pay rules against the relevant NI legislation and authoritative guidance.
- Confirm whether any NI-specific entitlement accrual rules or contractual arrangements alter the current product restriction.
- Keep NI holiday-pay calculation disabled until a separate NI implementation has been legally and payroll validated.


## Code-level limitations confirmed

- Enforced week-ending weekday and complete-week date boundary; no independent proof that the submitted payroll data itself covers a complete week.
- No payroll-item classification or source payslip reconciliation.
- No persisted 52-week history or leave-year ledger.
- No automated worker-status determination.
- No additional leave accrual during sickness/statutory family leave, and no associated average rolled-up holiday-pay payment during those periods.
- The capped entitlement helper is integrated into the calculator UI, but the cap and opening balances are user-supplied and cannot be independently verified; there is no persistent leave-year ledger.
- No carry-over, enhanced contractual leave, termination or all statutory edge cases.
- No automatic fair-pay calculation when the reference data is absent or insufficient.
- No persistent annual-leave recordkeeping, six-year retention, or audit trail; the calculator is not an employer's regulation 16B recordkeeping system.

## Recommended acceptance gate

Do not describe this holiday-pay workflow as independently validated or payroll-grade until:
1. A UK payroll practitioner signs off HPR-01 to HPR-07 in writing.
2. At least three independently calculated fixtures are supplied: ordinary variable-hours history, mixed holiday/work weeks, and a holiday-only week.
3. Week-boundary and 104-week selection tests match the practitioner's confirmed convention.
4. Any resulting calculation changes have regression tests and a fresh passing CI run.
5. The product UI clearly labels the result as an estimate and exposes unresolved assumptions.

## Sources reviewed

- GOV.UK — Holiday pay: https://www.gov.uk/holiday-entitlement-rights/holiday-pay
- GOV.UK — Holiday pay and entitlement reforms from 1 January 2024: https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024
- Acas — Calculating holiday pay: https://www.acas.org.uk/checking-holiday-entitlement/calculating-holiday-pay
- Acas — Holiday pay for irregular-hours and part-year workers: https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay
- Acas — Rolled-up holiday pay during sickness or statutory leave: https://www.acas.org.uk/irregular-hours-and-part-year-workers/rolled-up-holiday-pay
- Employment Rights Act 2025, section 35: https://www.legislation.gov.uk/ukpga/2025/36/section/35/2026-04-06
- Working Time Regulations 1998, regulation 16B: https://www.legislation.gov.uk/uksi/1998/1833/regulation/16B
- Acas — Keeping holiday records: https://www.acas.org.uk/checking-holiday-entitlement/keeping-records
