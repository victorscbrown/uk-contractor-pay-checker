# External payroll comparison pack — 2026/27

## Purpose and status

This pack is intended for an independent UK payroll practitioner or a controlled run against HMRC's public calculators / recognised payroll software. It defines repeatable inputs and the output fields to capture. Two published third-party PAYE comparison sets have now been reproduced: a monthly cumulative month-six example and a £30,000 annual-pay example across all four regular frequencies. The four-frequency comparison also checks employee NI. The remaining scenarios have not been run through a live HMRC calculator or commercial payroll engine. This does not claim HMRC certification or payroll-software parity.

The current application is an indicative calculator. Do not use it as a payroll submission engine, payslip generator or statutory recordkeeping system.

## Comparator hierarchy

1. HMRC's dedicated [umbrella-pay calculator](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) for end-to-end umbrella scenarios. It is updated for the current tax year, supports a single role and uses standard NI category A assumptions; it is the primary public comparator for the product's target case.
2. HMRC's [employee Income Tax calculator](https://www.gov.uk/guidance/work-out-an-employees-income-tax) to isolate PAYE.
3. HMRC's [employee National Insurance calculator](https://www.gov.uk/guidance/work-out-an-employees-national-insurance-contributions) to isolate employee Class 1 NI.
4. Independent commercial payroll software or a UK payroll practitioner for repeatable pay-period and cumulative cases.

HMRC Basic PAYE Tools is not the default route for this project: HMRC describes it as software for registered employers with fewer than 10 employees and says it is not designed for agents or bookkeepers. Use it only where an eligible employer has legitimate access and a suitable test payroll. The HMRC public calculator pages are available, but both the dedicated umbrella calculator and the employee PAYE calculator redirected to HMRC's cookie-blocked session page during the 12 December 2026 validation attempt. No live HMRC calculator result has been recorded; the published PayDocs PAYE example is the independent third-party comparison captured so far.

Use the same tax year, payment date, tax code, NI category, gross pay, pension basis and loan notices in both systems. A comparison is invalid if one system uses annualised assignment income while the other uses a single pay period.

## Scenario A — period-level PAYE and employee NI

**Purpose:** isolate the PAYE and employee NI engines before introducing pension, loans or umbrella-specific costs.

Common settings:
- Tax year: 2026/27.
- Tax jurisdiction: England.
- Tax code: 1257L, non-cumulative (week 1 / month 1 basis).
- NI category: A.
- Pension: none.
- Student loan and postgraduate loan: none.
- Other deductions, benefits, attachment orders and salary sacrifice: none.
- Pay period number: period 1 for the selected frequency.
- Gross pay: the amount in the table; treat it as taxable and NI-able gross employment pay.
- Do not include umbrella margin or employer-side costs in this isolated payroll comparison.

| Scenario | Frequency | Gross employment pay | Period number | Published NI PT | Published NI UEL | NI expected from 2026/27 category A thresholds |
|---|---|---:|---:|---:|---:|---:|
| A1 | Weekly | £1,000.00 | 1 | £242.00 | £967.00 | £58.66 |
| A2 | Fortnightly | £2,000.00 | 1 | £484.00 | £1,934.00 | £117.32 |
| A3 | Four-weekly | £4,000.00 | 1 | £968.00 | £3,868.00 | £234.64 |
| A4 | Monthly | £4,333.33 | 1 | £1,048.00 | £4,189.00 | £254.17 |

The NI expected values use 8% between the period Primary Threshold and Upper Earnings Limit, then 2% above the UEL, rounded to the nearest penny. They are arithmetic expectations from the published thresholds, not copied outputs from a live HMRC calculator.

Capture from each comparator:
- Taxable gross and NI-able gross.
- PAYE income tax.
- Employee Class 1 NI.
- Any tax-table or rounding explanation.
- Net pay before optional deductions.
- Exact comparator name, software version, URL / build, run date and payment date.

Capture the app result against the same inputs. Record each component separately; do not compare only net pay because offsetting errors can conceal component-level mismatches.

## Published external pay-frequency comparison — £30,000 annual pay

**Comparator:** AfterTaxSalary, *Fortnightly and Four-Weekly Pay After Tax (2026/27)*, published 1 December 2026. The page publishes one annual salary across weekly, fortnightly, four-weekly and monthly frequencies. Using its rounded gross-per-payday examples, the app reproduces the PAYE and category A employee NI components:

| Frequency | Gross per payday | Published PAYE | App PAYE | Published employee NI | App employee NI |
|---|---:|---:|---:|---:|---:|
| Weekly | £576.92 | £67.00 | £67.00 | £26.79 | £26.79 |
| Fortnightly | £1,153.85 | £134.00 | £134.00 | £53.59 | £53.59 |
| Four-weekly | £2,307.69 | £268.00 | £268.00 | £107.18 | £107.18 |
| Monthly | £2,500.00 | £290.20 | £290.20 | £116.16 | £116.16 |

The four-weekly NI result uses the exact-percentage thresholds of £968 PT and £3,868 UEL (four times the weekly thresholds). The page is a third-party worked example, not HMRC certification. It provides useful frequency coverage but does not validate Scottish rates, cumulative year-to-date calculations, umbrella costs or pensions. Source: [AfterTaxSalary 2026/27 fortnightly and four-weekly guide](https://aftertaxsalary.co.uk/fortnightly-pay-calculator), checked 12 December 2026.

## Scenario B — same gross in every frequency (existing regression fixture)

**Purpose:** preserve a deterministic codebase regression, not an annual-equivalent salary comparison.

Input: £3,000 gross in each pay period, 1257L England non-cumulative, NI category A, Plan 2 student loan, 5% employee net-pay pension and 3% employer pension illustration.

| Frequency | PAYE | Employee NI | Plan 2 | Employee pension | Employer pension |
|---|---:|---:|---:|---:|---:|
| Weekly | £975.77 | £98.66 | £219 | £42.35 | £25.41 |
| Fortnightly | £716.40 | £137.32 | £168 | £84.70 | £50.82 |
| Four-weekly | £406.40 | £162.56 | £64 | £126.00 | £75.60 |
| Monthly | £390.20 | £156.16 | £49 | £124.00 | £74.40 |

These are deterministic regression values using HMRC's published free-pay construction and taxable-pay/tax rounding method for supported codes. The gross amount is intentionally held constant per period, so the scenarios do not represent equivalent annual earnings. Only the separate monthly period-six case below has a published third-party output comparison.

## Scenario C — cumulative PAYE

**Purpose:** test year-to-date cumulative PAYE behaviour separately from non-cumulative period calculations.

Prepare two matched cases for each selected payroll frequency:
- Case C1: first pay period of the tax year, cumulative basis, no prior pay or tax.
- Case C2: a later period with exact year-to-date gross taxable pay, prior pension contributions where relevant, and tax already deducted in earlier periods.

The tester must record the exact payment date, tax period number, year-to-date taxable gross, tax already paid, tax code and any prior-employer pay/tax information. Do not estimate or invent prior tax values. The app's period number is the **payment count within the selected frequency** (for example, payment 2 of 26 for fortnightly pay), not HMRC's tax-week label. [HMRC's 2026/27 employer PAYE guide](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions) maps fortnightly cumulative payments to weeks 2, 4, 6 … 52 and four-weekly payments to weeks 4, 8, 12 … 52; the estimator applies the corresponding weekly free-pay amount across those elapsed weeks. The current calculator requires year-to-date tax history for cumulative periods after period 1 and does not model all prior-employer or tax-code-notice adjustments.

**Published third-party comparison now captured — C2 monthly, period 6:** PayDocs' 2026/27 PAYE calculator publishes a £3,000 payment, £18,000 year-to-date gross pay, tax code 1257L, £1,951.60 tax already deducted and £390.40 PAYE for the current month. It also publishes £6,289.56 tax-free pay to date, £11,710 taxable pay after rounding down to the pound, £2,342.00 cumulative tax due and £156.16 employee NI. The app now reproduces the PAYE values for this exact case and the £156.16 monthly NI independently. Source: [PayDocs PAYE calculator](https://paydocs.co/uk/paye-calculator), checked 12 December 2026. This is a published third-party calculator comparison, not an HMRC calculator output or payroll-practitioner sign-off.

## Official HMRC Scottish PAYE manual-table cross-check

HMRC's 2026/27 *Taxable Pay Tables B to D* provide an official manual-table method for Scottish monthly PAYE. They instruct users to round taxable pay down to the nearest whole pound before applying the Scottish rate tables. These two first-period non-cumulative examples independently reproduce the app's existing Scottish regression outputs:

| Case | Gross pay | 1257L free pay | Taxable pay after rounding down | HMRC table calculation | PAYE |
|---|---:|---:|---:|---|---:|
| Scottish month 1, standard band | £3,000.00 | £1,048.26 | £1,951 | Table C2: £279.29 + 21% × (£1,951 − £1,413) = £392.27 | £392.27 |
| Scottish month 1, top-rate band | £15,000.00 | £1,048.26 | £13,951 | Table C5: £3,975.44 + 48% × (£13,951 − £10,429) = £5,666.00 | £5,666.00 |

This is a direct comparison with HMRC's published manual tax tables, not a result from the interactive HMRC calculator or a commercial payroll engine. HMRC states that the manual tables are intended for the small number of employers exempt from online RTI filing; they are nevertheless an official published table-based cross-check of the calculation. Source: [HMRC Taxable Pay Tables B to D, 2026/27](https://assets.publishing.service.gov.uk/media/69a05a803e672177d0bc773f/Tax_Tables_B-D_2026_to_2027.pdf), checked 12 December 2026.

## Scenario D — umbrella assignment-cost reconciliation

**Purpose:** compare the assignment-income waterfall before employee payroll deductions.

Use a standardised reference case:
- Assignment rate: £500 per day.
- Days: 5 per week.
- Umbrella margin: £25 per week.
- Standard employer NI category A assumptions.
- Employer NI rate: 15%.
- Employer NI secondary threshold: supply the correct period-specific threshold to the calculator.
- Apprenticeship Levy allocation: 0 for this controlled scenario.
- Employer pension: 0.
- No expenses, salary sacrifice, benefits or other employer costs.

For annual cross-check only, a published third-party 2026/27 benchmark used 46 paid weeks: £115,000 assignment income, £1,150 margin, £14,197.83 employer NI, £99,652.17 gross employment pay, £27,292.87 Income Tax, £4,003.64 employee NI and £68,355.66 annual take-home. This is an annualised external arithmetic reference, not an HMRC result or a direct match to the app's single-period interface. Do not treat it as the comparator result for Scenario A.

When running the HMRC umbrella calculator, capture the assignment rate convention (hourly/daily/weekly), days or hours, umbrella margin, expenses, pension and loan settings exactly. Record all employer-side deductions separately from employee gross-pay deductions.

## Scenario E — holiday pay

**Purpose:** check statutory holiday calculations independently of PAYE and NI.

Use separate fixtures for:
1. Accrual: 68 hours worked in a pay period; statutory 12.07% method; expected 8.2076 hours before rounding and 8 hours after the nearest-hour rule.
2. Rolled-up pay: £1,000 total pay in a pay period; 12.07% method; expected £120.70, separately itemised.
3. Reference-period average: use a controlled set of complete pay weeks with varied hours and remuneration. Include relevant holiday pay and normal remuneration; exclude weeks that must be replaced because no pay was due, sickness or statutory leave. Retain the source payroll data and classification decision used by the reviewer.

The app's reference-period calculation uses the selected remuneration divided by selected hours to derive an indicative average hourly rate. The reviewer must confirm that this is the correct method for the actual worker/pay pattern and the holiday period being modelled. A zero-week reference history requires a fair-pay assessment; it must not be treated as zero holiday pay.

## Results register — complete during external testing

| Scenario | Comparator / version | Run date | Comparator PAYE | App PAYE | Comparator NI | App NI | Comparator net | App net | Difference / explanation | Reviewer |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---|
| A1 weekly | Not run | — | — | — | — | — | — | — | — | — |
| A2 fortnightly | Not run | — | — | — | — | — | — | — | — | — |
| A3 four-weekly | Not run | — | — | — | — | — | — | — | — | — |
| A4 monthly | Not run | — | — | — | — | — | — | — | — | — |
| P1 weekly (£30k annual) | AfterTaxSalary 2026/27 | 12 Dec 2026 | £67.00 | £67.00 | £26.79 | £26.79 | £483.13 | £483.13 | Published worked example reproduced | Not practitioner-reviewed |
| P1 fortnightly (£30k annual) | AfterTaxSalary 2026/27 | 12 Dec 2026 | £134.00 | £134.00 | £53.59 | £53.59 | £966.26 | £966.26 | Published worked example reproduced | Not practitioner-reviewed |
| P1 four-weekly (£30k annual) | AfterTaxSalary 2026/27 | 12 Dec 2026 | £268.00 | £268.00 | £107.18 | £107.18 | £1,932.51 | £1,932.51 | Published worked example reproduced; corrected four-week NI PT/UEL | Not practitioner-reviewed |
| P1 monthly (£30k annual) | AfterTaxSalary 2026/27 | 12 Dec 2026 | £290.20 | £290.20 | £116.16 | £116.16 | £2,093.64 | £2,093.64 | Published worked example reproduced | Not practitioner-reviewed |
| C2 monthly, period 6 | PayDocs public calculator | 12 Dec 2026 | £390.40 | £390.40 | £156.16 | £156.16 | £2,453.44 | £2,453.44 | Published comparator example reproduced; no other deductions | Not practitioner-reviewed |
| Cumulative | Not run | — | — | — | — | — | — | — | — | — |
| Umbrella waterfall | Not run | — | — | — | — | — | — | — | — | — |

## Acceptance criteria

A scenario is not accepted merely because net pay is close. The reviewer must:
- Reconcile taxable gross and NI-able gross.
- Reconcile PAYE and employee NI separately.
- Explain any threshold, periodisation or penny-rounding difference.
- Reconcile pension and student-loan bases separately when enabled.
- Reconcile employer NI, levy, employer pension and umbrella margin outside employee deductions.
- Record the source, date and exact settings used.
- Add a regression test for every resolved implementation discrepancy.
- Mark unsupported cases explicitly rather than forcing a result.

A payroll practitioner must review the complete scenario pack and the holiday-pay model before any claim of payroll fidelity or independent validation is made.

## Holiday-pay practitioner review

A code-and-guidance review has been documented in [the holiday-pay practitioner handoff](./holiday-pay-practitioner-review.md). It records the current hourly-rate formula, complete-week boundary limitations and the specific decisions requiring independent payroll confirmation. No external specialist sign-off has yet been obtained.

## Holiday-pay recordkeeping boundary

GOV.UK states that from 6 April 2026 employers must keep detailed annual-leave and holiday-pay records for at least 6 years. This calculator does not retain a worker's leave-year ledger or payroll history and must not be presented as satisfying an employer's recordkeeping duties. Users and employers must maintain authoritative records in their payroll / HR systems.

## Official sources

- GOV.UK, [Work out pay from an umbrella company](https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company) (updated 6 April 2026 for 2026/27; single-role calculator, standard category A NI).
- GOV.UK, [Download HMRC's Basic PAYE Tools](https://www.gov.uk/basic-paye-tools) (registered employers with fewer than 10 employees).
- GOV.UK, [How to use Basic PAYE Tools](https://www.gov.uk/government/publications/basic-paye-tools-user-guide/basic-paye-tools-user-guide) (not designed for agents or bookkeepers).
- GOV.UK, [Work out an employee's Income Tax](https://www.gov.uk/guidance/work-out-an-employees-income-tax).
- GOV.UK, [Work out an employee's National Insurance contributions](https://www.gov.uk/guidance/work-out-an-employees-national-insurance-contributions).
- GOV.UK, [Rates and thresholds for employers 2026 to 2027](https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027).
- GOV.UK, [Holiday pay](https://www.gov.uk/holiday-entitlement-rights/holiday-pay).
- GOV.UK, [Holiday pay and entitlement reforms](https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024).
- Acas, [Calculating holiday pay for irregular-hours and part-year workers](https://www.acas.org.uk/irregular-hours-and-part-year-workers/calculating-holiday-pay).
