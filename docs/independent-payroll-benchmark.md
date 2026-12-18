# Independent payroll benchmark — 2026/27

## Status and scope

This document records a first-pass independent arithmetic review of the Phase 1 umbrella PAYE estimator. It deliberately separates:

1. A published third-party umbrella-calculator result reproduced from its stated inputs.
2. Independent arithmetic recomputation using the published figures and rates.
3. Statutory parameter checks against HMRC publications.
4. Comparisons that remain outstanding because a live HMRC or payroll-software session has not been obtained.

This is not HMRC certification, payroll-software parity, or practitioner sign-off. The calculator remains an estimator.

## 1. Published end-to-end umbrella benchmark

**Comparator:** Pay Maths, 2026/27 umbrella calculator, page checked 12 December 2026.  
**Published scenario:** England; £500/day; 5 days/week; 46 weeks; £25/week umbrella margin; no levy, employer pension, employee pension or student loan; standard category A NI.

| Item | Published result | Independent arithmetic check |
|---|---:|---:|
| Assignment income | £115,000.00 | £500 × 5 × 46 = £115,000.00 |
| Umbrella margin | £1,150.00 | £25 × 46 = £1,150.00 |
| Gross employment pay | £99,652.17 | £113,850.00 less employer NI |
| Employer NI | £14,197.83 | (£99,652.17 − £5,000) × 15%, rounded to penny |
| Taxable income after allowance | £87,082.17 | £99,652.17 − £12,570 |
| Income Tax | £27,292.87 | £37,700 × 20% + £49,382.17 × 40%, rounded to penny |
| Employee NI | £4,003.64 | £37,700 × 8% + £49,382.17 × 2%, rounded to penny |
| Annual take-home | £68,355.66 | Gross less Income Tax and employee NI |

**Result:** all published amounts reproduce to the penny using the published 2026/27 thresholds and rates. The existing automated fixture `tests/external-umbrella-benchmark.test.ts` also matches these published values.

**Important qualification:** Pay Maths explicitly describes this as a whole-tax-year calculation using annual NI thresholds. It warns that actual pay-period payroll can differ slightly because each period uses its own thresholds and rounding. This benchmark therefore validates one annualised standard umbrella scenario; it does not validate the app's weekly/monthly PAYE table behavior, cumulative PAYE, pensions, student loans, or holiday-pay implementation.

## 2. Independent employee NI arithmetic by pay frequency

The following figures were recomputed from the 2026/27 category A rates (8% between the Primary Threshold and Upper Earnings Limit; 2% above the UEL) and the period thresholds recorded in the validation pack. They are arithmetic cross-checks, not outputs copied from an HMRC interactive calculator.

| Frequency | Gross pay | Primary Threshold | UEL | Independent NI result |
|---|---:|---:|---:|---:|
| Weekly | £1,000.00 | £242.00 | £967.00 | £58.66 |
| Fortnightly | £2,000.00 | £484.00 | £1,934.00 | £117.32 |
| Four-weekly | £4,000.00 | £968.00 | £3,868.00 | £234.64 |
| Monthly | £4,333.33 | £1,048.00 | £4,189.00 | £254.17 |

Each result is calculated as 8% of earnings between the period PT and UEL, plus 2% of earnings above the UEL, rounded to the nearest penny. The four app outputs match these independently recomputed arithmetic values.

A second monthly check at £3,000 gross gives employee NI of £156.16, matching the app's current fixture.

## 3. Independent monthly employee NI calculator comparison

**Comparator:** Pay Maths, 2026/27 National Insurance calculator, checked 12 December 2026. The published page displays a £3,000 monthly category A case.

| Item | Pay Maths published result | App regression |
|---|---:|---:|
| Gross monthly pay | £3,000.00 | £3,000.00 |
| Monthly Primary Threshold | £1,048.00 | £1,048.00 |
| Monthly Upper Earnings Limit | £4,189.00 | £4,189.00 |
| Employee NI | £156.16 | £156.16 |

The comparator shows £1,952.00 of earnings charged at 8%, giving £156.16. The app's period employee NI tests assert the same monthly thresholds and deduction. This is a genuine published third-party calculator output comparison for one monthly employee-NI case, not an HMRC result or payroll practitioner sign-off.

The same page explains that its employee NI calculator offers weekly or monthly periods. It does not provide the required fortnightly and four-weekly cases in its published examples. Those are covered here by independent arithmetic fixtures using the corresponding HMRC period thresholds. The four-weekly exact-percentage thresholds are £968 and £3,868, derived by multiplying the weekly £242 and £967 thresholds by four; these differ from the four-weekly pension qualifying-earnings limits. HMRC's own calculator supports weekly, fortnightly, four-weekly and monthly frequencies, but its live session still redirects to a cookie-blocked page in this environment.

## 4. Published third-party comparison across all standard pay frequencies

**Comparator:** AfterTaxSalary, *Fortnightly and Four-Weekly Pay After Tax (2026/27)*, published 1 December 2026. Its £30,000 annual-pay example provides the following per-payday figures; the app reproduces each published PAYE and employee NI amount using the matching gross payment and standard 1257L / category A settings.

| Frequency | Gross per payday | PAYE | Employee NI |
|---|---:|---:|---:|
| Weekly | £576.92 | £67.00 | £26.79 |
| Fortnightly | £1,153.85 | £134.00 | £53.59 |
| Four-weekly | £2,307.69 | £268.00 | £107.18 |
| Monthly | £2,500.00 | £290.20 | £116.16 |

The four-weekly NI comparison also exposed an implementation issue: the exact-percentage method uses four times the weekly PT and UEL (£968 and £3,868), not the four-weekly pension qualifying-earnings limits (£967 and £3,867). The estimator and regression tests have been corrected. Source: [AfterTaxSalary 2026/27 guide](https://aftertaxsalary.co.uk/fortnightly-pay-calculator), checked 12 December 2026. This is a third-party comparison, not HMRC certification or practitioner sign-off.

## Official HMRC Scottish PAYE manual-table cross-check

HMRC's 2026/27 *Taxable Pay Tables B to D* provide an official manual-table method for Scottish monthly PAYE. They instruct users to round taxable pay down to the nearest whole pound before applying the Scottish rate tables. These two first-period non-cumulative examples independently reproduce the app's existing Scottish regression outputs:

| Case | Gross pay | 1257L free pay | Taxable pay after rounding down | HMRC table calculation | PAYE |
|---|---:|---:|---:|---|---:|
| Scottish month 1, standard band | £3,000.00 | £1,048.26 | £1,951 | Table C2: £279.29 + 21% × (£1,951 − £1,413) = £392.27 | £392.27 |
| Scottish month 1, top-rate band | £15,000.00 | £1,048.26 | £13,951 | Table C5: £3,975.44 + 48% × (£13,951 − £10,429) = £5,666.00 | £5,666.00 |

This is a direct comparison with HMRC's published manual tax tables, not a result from the interactive HMRC calculator or a commercial payroll engine. HMRC states that the manual tables are intended for the small number of employers exempt from online RTI filing; they are nevertheless an official published table-based cross-check of the calculation. Source: [HMRC Taxable Pay Tables B to D, 2026/27](https://assets.publishing.service.gov.uk/media/69a05a803e672177d0bc773f/Tax_Tables_B-D_2026_to_2027.pdf), checked 12 December 2026.

## 5. PAYE free-pay and rounding validation

The first independent PAYE review identified that the estimator was dividing the nominal £12,570 allowance evenly by 12 and rounding progressive-band slices to pennies. That is not HMRC's computerised PAYE routine. HMRC's 2026/27 Specification for PAYE Tax Table Routines (version 24.0, paragraphs 4.3.1–4.3.2 and 4.4.4) specifies tax-code-specific free pay, rounded up to a penny for the first period; cumulative taxable pay is then rounded down to a whole pound and the calculated tax is rounded down to a penny.

For tax code 1257L, HMRC's published method produces these first-period free-pay amounts:

| Frequency | HMRC free pay per payment |
|---|---:|
| Weekly | £241.92 |
| Fortnightly | £483.84 |
| Four-weekly | £967.68 |
| Monthly | £1,048.26 |

For the monthly case, the app now calculates:
- Gross pay: £3,000.00
- HMRC free pay: £1,048.26
- Taxable pay before whole-pound rounding: £1,951.74
- Taxable pay used for PAYE: £1,951
- PAYE at 20%: £390.20

The app's test suite now covers all four regular pay frequencies, and uses the same HMRC free-pay construction for weekly, fortnightly and four-weekly periods. HMRC's CWG2 guidance maps fortnightly cumulative payments to tax weeks 2, 4 … 52 and four-weekly payments to weeks 4, 8 … 52.

**External comparison:** PayDocs publishes a 2026/27 month-six example with £3,000 current gross pay, £18,000 cumulative gross pay, £1,951.60 tax already deducted, and £390.40 PAYE for the current month. The app now reproduces £6,289.56 cumulative free pay, £2,342.00 tax due to date and £390.40 current PAYE for that exact published scenario. This is a third-party calculator comparison, not HMRC certification or a commercial payroll-engine audit.

The HMRC computerised routine's exact method is now implemented for the supported standard numeric/L, BR, D0, D1 and NT code paths. Regulatory deduction caps, K codes, other suffixes, prior-employer adjustments, week 53 and unusual payroll cases remain excluded.

## 6. Existing statutory worked-example checks

The current regression suite also includes HMRC-published worked examples for:
- Plan 1 student loan: £565 weekly earnings gives a £4 deduction.
- Postgraduate loan: £2,083 monthly earnings gives a £19 deduction.

Those fixtures check the stated HMRC examples and rounding method. They do not validate every student-loan plan, notice, unusual pay period, or all commercial payroll implementations.

## 7. Expanded student-loan plan arithmetic checks

HMRC's 2026/27 deduction tables specify the pay-period thresholds, 9% undergraduate rate, 6% postgraduate rate, whole-pound downward rounding, and the weekly-average/multiplier method for fortnightly and four-weekly payroll. The existing tests already reproduce HMRC's explicit Plan 1 weekly (£565 earnings → £4) and postgraduate monthly (£2,083 → £19) worked examples.

Additional deterministic cases have now been added for Plans 2, 4 and 5:

| Plan | Frequency | NI-able earnings | Threshold | Expected deduction |
|---|---|---:|---:|---:|
| Plan 2 | Monthly | £3,000 | £2,448.75 | £49 |
| Plan 4 | Monthly | £3,000 | £2,816.25 | £16 |
| Plan 5 | Monthly | £2,200 | £2,083.33 | £10 |
| Plan 2 | Weekly | £700 | £565.09 | £12 |
| Plan 4 | Weekly | £800 | £649.90 | £13 |
| Plan 5 | Weekly | £600 | £480.76 | £10 |

These results are arithmetic reproductions of HMRC's stated thresholds, percentages and rounding rules; they are not copied from a live payroll engine. The tests now exercise every undergraduate plan's weekly and monthly deduction path, alongside the existing multi-week rounding tests. HMRC confirms that loanable earnings use the same gross pay basis as employer secondary Class 1 NI, and that multi-week periods use an average weekly amount, multiply the rounded weekly deduction by the number of weeks, and record the total in payroll. <https://www.gov.uk/government/publications/sl3-student-loan-deduction-tables/2026-to-2027-student-and-postgraduate-loan-deduction-tables>

## 8. Pension qualifying-earnings and contribution checks

**Statutory source:** The Pensions Regulator's 2026/27 earnings thresholds and minimum contribution guidance, cross-checked against NEST's published qualifying-earnings calculation guidance.

The 2026/27 lower and upper qualifying-earnings limits are:

| Pay frequency | Lower limit | Upper limit |
|---|---:|---:|
| Weekly | £120 | £967 |
| Fortnightly | £240 | £1,934 |
| Four-weekly | £480 | £3,867 |
| Monthly | £520 | £4,189 |

The minimum qualifying-earnings contribution is 8% in total, including at least 3% from the employer. The standard employee share is 5%. NEST confirms that the calculation uses the portion of each pay period's earnings between the lower and upper limits.

The new regression cases independently reproduce the following 5% employee / 3% employer examples, with relief at source:

| Frequency | Gross pay | Qualifying earnings | Employee gross | Employee payroll deduction | Basic-rate relief | Employer |
|---|---:|---:|---:|---:|---:|---:|
| Weekly | £200 | £80 | £4.00 | £3.20 | £0.80 | £2.40 |
| Fortnightly | £500 | £260 | £13.00 | £10.40 | £2.60 | £7.80 |
| Four-weekly | £1,000 | £520 | £26.00 | £20.80 | £5.20 | £15.60 |
| Monthly | £3,000 | £2,480 | £124.00 | £99.20 | £24.80 | £74.40 |

A direct published worked-example comparison is also available from the Low Incomes Tax Reform Group: a worker earning £250 weekly has £130 qualifying earnings after the £120 lower threshold; the 5% employee gross contribution is £6.50, of which £5.20 is deducted from net pay under relief at source, with £1.30 tax relief; the employer's 3% contribution is £3.90. The added regression test matches these amounts exactly. This is a published worked example, not an output from a live pension provider payroll engine.\n\n**Result:** the estimator's qualifying-earnings limits and arithmetic match the published statutory band method for all four supported pay frequencies. The added tests are independent arithmetic fixtures using the published thresholds and rates. They are not output comparisons against a live NEST or other pension-provider payroll engine. Provider-specific pensionable pay definitions, rounding, enrolment eligibility, salary sacrifice and scheme rules remain outside this estimator's scope.

Sources: Low Incomes Tax Reform Group, [Pensions auto enrolment: information for employers](https://www.litrg.org.uk/employers/pay-and-deductions/pensions-auto-enrolment-information-employers); The Pensions Regulator, [Earnings thresholds](https://www.thepensionsregulator.gov.uk/employers/new-employers/im-an-employer-who-doesnt-have-to-provide-a-pension-now/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds) and [Making contributions to your pension scheme](https://www.thepensionsregulator.gov.uk/en/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/choose-a-pension-scheme/understanding-your-costs/making-contributions-to-your-pension-scheme); NEST, [Qualifying earnings calculation](https://www.nestpensions.org.uk/schemeweb/helpcentre/contributions/calculating-contributions/calculate-contributions-using-qualifying-earnings.html).

## 8. Cumulative PAYE reference cases

Cumulative regression cases now use HMRC's free-pay construction and tax rounding rules:

| Jurisdiction / frequency | Period | Gross pay to date | Tax due to date | Tax already paid | Current-period deduction |
|---|---:|---:|---:|---:|---:|
| England, monthly | 3 | £9,000 | £1,171.00 | £780.60 | £390.40 |
| England, weekly | 13 | £13,000 | £2,057.00 | £1,898.40 | £158.60 |
| Scotland, monthly | 6 | £18,000 | £2,354.48 | £1,962.00 | £392.48 |

The prior PAYE fixtures were corrected because they had used a simple annual allowance division and rounded tax slices to pennies, rather than HMRC's tax-code-specific free-pay and whole-pound/penny-down rules. The Scottish month-six one-penny manual-table difference recorded in the earlier review is no longer an appropriate comparison: the earlier taxable-pay basis was wrong. The new method is grounded in HMRC's computerised PAYE specification, not the manual tables alone. The PayDocs month-six example provides one independent third-party check; a live HMRC calculator or commercial payroll-engine comparison remains outstanding.

Sources: HMRC, [2026 to 2027 Employer further guide to PAYE and National Insurance](https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions); HMRC, [2026/27 Taxable Pay Tables B-D](https://assets.publishing.service.gov.uk/media/69a05a803e672177d0bc773f/Tax_Tables_B-D_2026_to_2027.pdf).

## 9. Results and unresolved validation

| Area | Current evidence | Status |
|---|---|---|
| Annual umbrella assignment waterfall | Pay Maths published 2026/27 result; independent arithmetic recomputation; app regression fixture | Matched for this one annual case |
| Annual Income Tax | Published benchmark and independent band calculation | Matched for this one annual case |
| Annual employee NI | Published benchmark and independent rate calculation | Matched for this one annual case |
| Period employee NI | Four pay-frequency arithmetic checks using HMRC rates/thresholds | Arithmetic matched; no live HMRC output |
| PAYE free pay and rounding | HMRC computerised PAYE specification and 4-frequency regression cases | Method implemented for supported codes; wider scenario comparison outstanding |
| Monthly and cumulative PAYE | PayDocs month-six published example reproduced; HMRC specification cross-check | One external case matched; broader payroll-engine comparison outstanding |
| Scotland PAYE | HMRC rate bands and HMRC free-pay/rounding method regression | Arithmetic aligned to published method; practitioner review outstanding |
| Student loans | HMRC worked examples and internal frequency tests | Limited worked-example validation only |
| Pension | Statutory qualifying-earnings arithmetic and internal tests | Scheme-specific and payroll comparison outstanding |
| Holiday pay | Published statutory examples and code/guidance review | Practitioner sign-off outstanding |
| End-to-end pay-period umbrella scenarios | No matching live HMRC/payroll-software output captured | Outstanding |

## 10. Next lowest-friction checks

1. Keep the published annual umbrella result as a narrow external benchmark.
2. Use HMRC's published tax, NI and student-loan tables to expand the independent reference calculations, keeping each component separate.
3. Retry the public HMRC calculators only where a working session is available; do not block the work on cookie/session failures.
4. Seek one targeted payroll practitioner review only after the reference cases and discrepancy register are ready.

No personal payslip is required for the checks recorded here. No production deployment or merge is authorized by this work.

## Sources

- HMRC, [2026/27 Taxable Pay Tables B-D](https://assets.publishing.service.gov.uk/media/69a05a803e672177d0bc773f/Tax_Tables_B-D_2026_to_2027.pdf) — manual taxable-pay rounding and Scottish cumulative rate tables; used only as a secondary reference, not as an RTI payroll-software comparator.
- HMRC, [Specification for PAYE tax table routines version 24.0](https://www.gov.uk/government/publications/payroll-technical-specifications-income-tax) — computerised free-pay construction, cumulative taxable-pay rounding and tax rounding.
- HMRC, [Rates and thresholds for employers 2026 to 2027](https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027) — Income Tax rates, Personal Allowance, Class 1 NI thresholds and rates.
- PayDocs, [2026/27 PAYE calculator](https://paydocs.co/uk/paye-calculator) — published month-six PAYE example used for the independent comparison.
- HMRC, [2026 to 2027 Student and Postgraduate Loan deduction tables](https://www.gov.uk/government/publications/sl3-student-loan-deduction-tables/2026-to-2027-student-and-postgraduate-loan-deduction-tables) — thresholds, calculation and rounding guidance.
- Pay Maths, [Umbrella company calculator 2026/27](https://paymaths.co.uk/calculators/umbrella-company/) — published annualised umbrella scenario and explicit pay-period limitation.
