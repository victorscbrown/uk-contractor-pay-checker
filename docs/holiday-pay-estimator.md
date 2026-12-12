# Holiday entitlement and pay calculations — 2026/27

## Scope
The holiday foundation separates (1) statutory leave accrual, (2) the 52-week holiday-pay reference period and (3) payroll treatment. These components do not determine worker status or classify every contractual entitlement. **Jurisdiction: Great Britain only (England, Scotland and Wales).** The estimator does not support Northern Ireland. Northern Ireland has separate Working Time Regulations; current nidirect guidance describes a 12-week holiday-pay reference period and says rolled-up holiday pay is not permitted. The application blocks holiday-pay estimates when Northern Ireland is selected. Do not use this estimator for a Northern Ireland worker.

## Statutory entitlement
For leave years beginning on or after 1 April 2024, qualifying irregular-hours and part-year workers accrue statutory holiday at 12.07% of hours worked in each pay period. Accrual is rounded to the nearest whole hour: below 30 minutes down; 30 minutes or more up.

The statutory minimum is 5.6 weeks, subject to a maximum of 28 days. The calculator now passes a caller-supplied 5.6-week maximum converted into hours for the worker's actual pattern to the entitlement engine. It also requires the opening total accrued entitlement separately from the opening available balance. The engine caps new accrual at the statutory maximum, while leave taken reduces available hours but does not reduce the total accrued entitlement. The interface does not infer the cap from days worked per week or assume a five-day pattern.

The module does not decide whether the worker legally meets the irregular-hours or part-year definition. An umbrella or agency worker is not automatically in either category.

## 52-week holiday-pay reference period
For qualifying irregular-hours and part-year workers, the calculation selects up to 52 eligible paid weeks before the first day of holiday, looking back no more than 104 weeks. The supplied records must represent complete pay weeks, using the worker's actual pay-week convention. The interface asks the user to select the week-ending weekday (Saturday by default), and the code validates that every supplied date uses that weekday. It anchors the reference window to the last complete pay week before the first day of holiday, then permits the 104 complete weeks ending on or before that boundary. This date check cannot independently prove that a CSV row contains a complete and accurate payroll week. It excludes weeks marked ineligible (for example, weeks requiring replacement because of no pay, sickness or statutory leave), and weeks with no remuneration. It uses fewer than 52 weeks if that is all that is available.

It returns average weekly remuneration and an average hourly rate (total remuneration divided by total hours in selected weeks). The hourly rate is unavailable where the selected weeks contain no hours. If no eligible paid weeks exist, a fair-pay assessment is required rather than assuming zero pay.

The caller must provide correctly classified weekly payroll data. For irregular-hours and part-year workers, holiday pay received during the reference period is included in the average, including a week where holiday pay is the only pay received. Record that week as eligible, enter the holiday remuneration, and enter zero hours actually worked. A week containing sickness or statutory family leave must be marked ineligible and replaced by an earlier qualifying paid week where available, even if SSP or statutory family-leave pay was received. A week with no pay is also excluded. Do not apply the holiday-week treatment to regular-hours workers with variable pay, for whom holiday weeks are treated differently.

Use gross qualifying remuneration before employee tax, National Insurance and pension deductions. Relevant elements can include basic pay for work, holiday pay for these worker categories, task-linked commission, status-related payments (for example, seniority or professional-qualification payments) and overtime regularly paid during the preceding 52 weeks. Bonus treatment depends on the nature of the bonus. Do not automatically include statutory payments, expense reimbursements or other allowances without confirming their legal treatment. The calculator does not classify payslip items: the user must supply a correctly classified total from payroll records.

## Integration requirements
- Maintain the entitlement ledger by leave year; do not infer opening balances from one pay-period calculation. The calculator requires the opening available-hours balance, opening total accrued entitlement and the statutory cap in hours. It calculates the current-period movement but does not persist the ledger.
- Under rolled-up holiday pay, the worker still accrues and takes statutory leave. The calculator tracks leave hours taken against the available-hours balance but does not add a second holiday-pay payment when leave is taken.
- Derive the 5.6-week cap in hours from the worker's actual contractual pattern, apply the statutory 28-day maximum where relevant, and review if the pattern changes. Enter the resulting hours; do not use days worked per week as a substitute for normal weekly hours.
- Supply complete weekly payroll records and select the correct pay-week ending weekday (Saturday is the default for a Sunday-to-Saturday week; choose another day only where that reflects the worker's actual payroll week).
- Holiday pay becomes taxable gross when paid. Accrued entitlement is not an employee deduction or umbrella margin.
- Do not combine rolled-up pay with a second payment for the same entitlement.
- Rolled-up pay follows the GOV.UK worked-example sequence: round total pay divided by 100 to the nearest penny, multiply by 12.07, then round the holiday-pay amount to the nearest penny.

## Limitations / controls
No automatic worker classification, payroll-component interpretation, carry-over, family-leave, long-term sickness, termination, enhanced contractual entitlement or special absence calculations. In particular, this estimator does not calculate additional statutory leave accrual during sickness or statutory family leave, or the average holiday-pay payments due during those periods where rolled-up holiday pay is in use. These protections require separate treatment and must not be inferred from hours worked in the current pay period.

### Annual-leave recordkeeping duty from 6 April 2026
Regulation 16B of the Working Time Regulations 1998, inserted by section 35 of the Employment Rights Act 2025 and in force from 6 April 2026, requires employers to keep records adequate to show compliance with specified annual-leave entitlement and pay duties and to retain those records for six years from the date they were made. Acas describes the practical records as including leave taken, carry-over, holiday pay, payments in lieu and the components included in holiday pay (for example, commission or bonus where relevant).

This calculator is a client-side estimate. It does not maintain a leave-year ledger, preserve payroll history, record leave taken or carried over, or retain evidence of holiday-pay components. It is not an annual-leave management or statutory recordkeeping system. Employers must maintain their own adequate records and retention controls.

## Official references
- GOV.UK, Holiday pay (Great Britain): https://www.gov.uk/holiday-entitlement-rights/holiday-pay
- nidirect, Taking your holidays (Northern Ireland): https://www.nidirect.gov.uk/articles/taking-your-holidays
- Working Time Regulations (Northern Ireland) 2016: https://www.legislation.gov.uk/nisr/2016/49
- GOV.UK, Calculate leave entitlement: https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement
- GOV.UK, Holiday pay and entitlement reforms: https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024
- Acas, Holiday pay for irregular-hours and part-year workers: https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay
- Acas, Building up holiday: https://www.acas.org.uk/irregular-hours-and-part-year-workers
- Employment Rights Act 2025, section 35 (annual-leave records, in force 6 April 2026): https://www.legislation.gov.uk/ukpga/2025/36/section/35/2026-04-06
- Working Time Regulations 1998, regulation 16B: https://www.legislation.gov.uk/uksi/1998/1833/regulation/16B
- Acas, Keeping holiday records: https://www.acas.org.uk/checking-holiday-entitlement/keeping-records
