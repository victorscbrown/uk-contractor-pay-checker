# End-to-end payroll scenario validation — 12 December 2026

## Status

This is a source-and-test review of the current `holiday-pay-review` branch. It records what the existing automated suite actually exercises, the expected outputs asserted by those tests, and the remaining independent-validation gaps.

**Latest code revision checked:** `2c5351967420c38b9191198ea64fe2bbf9f6b568` (`2c53519`), which adds a cumulative period-six PAYE regression combining net-pay pension, Plan 2 and postgraduate-loan deductions, plus employer-side levy and pension allocations.

**CI:** both the push workflow (run [49018534866](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49018534866)) and pull-request workflow (run [49018538867](https://github.com/victorscbrown/uk-contractor-pay-checker/actions/runs/49018538867)) completed successfully against `2c53519`. The push job confirms:
- 117 unit tests passed across 15 test files.
- Dependency audit reported 0 vulnerabilities.
- TypeScript check and production build passed.
- Playwright: 33 browser tests passed, 5 skipped in the desktop project. The corresponding mobile-project tests passed, including mobile layout, focus movement, touch-target sizing, 320px reflow and enlarged-text checks.
- Automated axe-core WCAG 2.2 A/AA checks passed in initial and result states.

The PR remains open, draft and unmerged. No production deployment or merge was performed. The existing branch preview remains the review environment; do not treat it as production.

## 1. Assignment-to-gross reconciliation

The assignment engine solves in integer pence:

`assignment income = umbrella margin + gross employment pay + employer NI + levy allocation + employer pension cost`

The binary-search result is checked against the available assignment funds. The current tests cover:

| Fixture | Inputs | Asserted result | Status |
|---|---|---|---|
| Standard monthly pipeline | Assignment £3,487.45; margin £100; employer NI threshold £417; employer NI 15% | Gross employment pay £3,000; employer NI £387.45 | Automated pass |
| Published annualised umbrella benchmark | Annual assignment income £115,000; margin £1,150; annual employer NI threshold £5,000; employer NI 15% | Gross £99,652.17; employer NI £14,197.83; unallocated balance £0 | Automated pass against published third-party annual example |
| Optional employer-side costs | Same standard assignment with 0.5% levy allocation and 1% employer pension allocation | Employer pension cost kept on employer side and excluded from employee deductions | Automated pass |

**Boundary:** the annualised external fixture is not a like-for-like comparison with the app's single-period UI. The levy input is an explicit allocation percentage, not a calculation of the umbrella employer's annual levy, allowance or connected-employer position. Employment Allowance and special employer NI circumstances are not inferred.

## 2. Employee payroll and net-pay pipeline

The existing end-to-end fixture uses a £3,000 monthly gross employment-pay result, 2026/27, England, 1257L non-cumulative, standard NI category A.

| Scenario | PAYE | Employee NI | Student loan | Employee pension payroll deduction | Net take-home |
|---|---:|---:|---:|---:|---:|
| Plan 2, no pension | £390.20 | £156.16 | £49.00 | £0.00 | £2,404.64 |
| Relief at source, 5% qualifying earnings | £390.20 | £156.16 | — | £99.20 | £2,354.44 |
| Net pay, 5% qualifying earnings | £365.40 | £156.16 | — | £124.00 | £2,354.44 |

The pension tests also assert gross employee contribution £124 and basic-rate relief £24.80 in the relief-at-source case. The net-pay case reduces PAYE taxable gross to £2,876.00. A separate cumulative net-pay fixture checks year-to-date pension contributions and period-two PAYE.

### Combined monthly payroll regression — added in `e863193`

A single end-to-end test now exercises the assignment-cost and employee-payroll sides together. It uses a £3,000 gross monthly employment-pay target, £100 umbrella margin, £417 employer NI threshold, 15% employer NI, 0.5% levy allocation and 3% employer pension allocation. The independently derived assignment funding is:

| Assignment component | Expected |
|---|---:|
| Gross employment pay | £3,000.00 |
| Employer NI: (£3,000 − £417) × 15% | £387.45 |
| Levy allocation: £3,000 × 0.5% | £15.00 |
| Employer pension allocation: £3,000 × 3% | £90.00 |
| Umbrella margin | £100.00 |
| **Required assignment income** | **£3,592.45** |
| Unallocated balance | £0.00 |

Employee-side outputs are independently derived from the published 2026/27 period thresholds and rates:

| Employee payroll item | Relief at source | Net pay |
|---|---:|---:|
| PAYE taxable gross | £3,000.00 | £2,876.00 |
| PAYE | £390.20 | £365.40 |
| Category A employee NI | £156.16 | £156.16 |
| Employee pension payroll deduction | £99.20 | £124.00 |
| Basic-rate pension relief shown separately | £24.80 | £0.00 |
| Plan 2 deduction | £49.00 | £49.00 |
| Postgraduate loan deduction | £75.00 | £75.00 |
| **Total employee deductions** | **£769.56** | **£769.56** |
| **Net take-home pay** | **£2,230.44** | **£2,230.44** |

The test asserts that employer costs remain outside employee deductions, the assignment reconciles to zero balance, the Plan 2 and postgraduate deductions are both included, and the relief-at-source and net-pay methods produce the same net result for this basic-rate case. The expected values are calculated from the stated thresholds, percentage rates and rounding rules; they are not copied from the function output.

A second combined regression now covers cumulative period six. With £18,000 year-to-date gross, £744 year-to-date net-pay pension contributions, and £3,000 current gross, the taxable year-to-date amount is £17,256. Less six monthly free-pay amounts of £1,048.26 (£6,289.56) gives £10,966.44, rounded down to £10,966. Cumulative PAYE is £2,193.20; after £1,827.60 previously deducted, current PAYE is £365.60. Current employee NI is £156.16, net-pay pension £124, Plan 2 £49 and postgraduate loan £75. Total current deductions are £769.76 and net pay is £2,230.24. Employer-side levy (£15) and employer pension (£90) remain separately reconciled in assignment funding. Both CI workflows passed this test.

These are internal arithmetic regressions, not external payroll-engine comparisons or practitioner sign-off.

## 3. Pay-frequency coverage

The end-to-end annual-pay regression uses the published £30,000 annual-pay example and its rounded gross-per-payday figures:

| Frequency | Gross per payday | PAYE | Employee NI | Net |
|---|---:|---:|---:|---:|
| Weekly | £576.92 | £67.00 | £26.79 | £483.13 |
| Fortnightly | £1,153.85 | £134.00 | £53.59 | £966.26 |
| Four-weekly | £2,307.69 | £268.00 | £107.18 | £1,932.51 |
| Monthly | £2,500.00 | £290.20 | £116.16 | £2,093.64 |

The test asserts all four frequencies through assignment reconciliation, PAYE, employee NI and net pay. These values reproduce the cited third-party worked example; they are not HMRC interactive calculator outputs.

A second regression holds gross pay at £3,000 in each frequency to exercise period-specific PAYE, NI, Plan 2 and pension calculations. It is deliberately not an annual-equivalent comparison. The matrix and expected values are documented in [the payroll validation matrix](./payroll-validation-matrix.md).

## 4. Holiday-pay integration

The tests cover:
- Rolled-up holiday pay of £120.70 on £1,000 work pay, reconciled inside (not on top of) assignment gross.
- Paid leave using a 52-week reference fixture: 52 paid weeks at £2,000 and 40 hours each produce a £50.00 average hourly rate; 8 hours leave produces £400.00 holiday pay.
- Rejection when the reference history is missing.
- Rejection when work pay plus holiday pay does not exactly reconcile to assignment gross.
- Accrual, leave balance, rolled-up eligibility, half-hour rounding, 104-week lookback and excluded statutory/sickness weeks in the component tests.

### Specific issue requiring independent method confirmation

The reference-period module selects up to 52 eligible paid weeks, sums normal remuneration and divides that amount by the sum of `hoursWorked` to produce an average hourly rate. The tests deliberately include a paid holiday-only week in remuneration while recording zero hours actually worked.

This is a plausible weighted-average implementation, but the correct treatment of paid holiday weeks, hours paid but not worked, and the conversion from the statutory 52-week average-pay method to an hourly rate must be confirmed for the actual worker/pay pattern. The statutory reference-period rules do not by themselves certify that every hourly conversion is appropriate. **No defect is declared here.** This remains a named question in the holiday-pay practitioner handoff and should not be silently treated as legally settled.

The module also relies on the caller to determine week eligibility and which pay components count as normal remuneration. It is not a leave-year ledger and does not fully model protected absence, carry-over, contractual enhancements or termination rules.

## 5. Remaining scenarios to add or independently run

| Priority | Scenario | Why it matters | Current status |
|---|---|---|---|
| High | One monthly assignment with employer NI, margin, employer pension, employee pension, Plan 2 and postgraduate loan together | Checks all deductions and assignment costs interact without double counting | Combined RAS and net-pay fixture added in `e863193`; automated CI passed |
| High | Same gross with relief-at-source versus net-pay pension, with Plan 2 and postgraduate loans | Confirms PAYE treatment differs while NI/loan basis remains gross NI-able earnings | Combined comparison now automated; external payroll comparator remains outstanding |
| High | Cumulative period 6 with net-pay pension, Plan 2 and postgraduate loan | Confirms year-to-date taxable gross, pension contributions and current-period deductions are handled on the correct bases | Combined regression added in `2c53519`; both CI workflows passed; external comparator outstanding |
| High | Holiday paid in a period with assignment employer NI, PAYE and employee NI | Confirms holiday pay is included once in gross and flows through all applicable deductions | Rolled-up integration and payroll pipeline coverage exist; an exact externally benchmarked holiday-paid payslip remains outstanding |
| Medium | Employer NI thresholds and employer pension/levy allocations at boundary values | Tests zero/low gross, threshold crossing and penny rounding | Component tests exist; real umbrella policy and annual levy allocation still need external evidence |
| Medium | Scottish PAYE with pension and loans | Confirms jurisdiction-specific PAYE while NI/loan rules remain UK-wide | Scottish PAYE table cases exist; combined independent comparator outstanding |

The next code-level validation should focus on edge conditions and an externally matched payroll comparator. The cumulative period-six scenario is now covered internally; do not treat that as external validation.

## 6. Independent validation still outstanding

1. Run matched period-level scenarios through HMRC's dedicated umbrella calculator and PAYE/NI tools when an accessible session is available. The interactive journeys were cookie/session blocked in the recorded browser attempt; no HMRC live output is claimed.
2. Run a controlled payroll-software comparison for all four standard frequencies, including cumulative PAYE, pension methods and loan deductions.
3. Resolve the holiday hourly-rate conversion question with a payroll specialist or a carefully matched recognised payroll fixture.
4. Obtain independent confirmation of the umbrella's employer NI, levy and employer-pension allocation assumptions.
5. Review the user-facing explanation of assumptions and limitations. Automated browser and accessibility tests are green, but these are not a substitute for manual visual review on a physical mobile device.

## Conclusion

The current branch has green push and pull-request CI runs against `2c53519`: 117 unit tests across 15 files, zero reported dependency vulnerabilities, successful TypeScript checks and production build, and 33 Playwright browser tests passed with 5 desktop-project skips. The combined monthly and cumulative period-six payroll regressions are included in those 117 unit tests. The mobile browser project passed its layout, focus, touch-target, 320px reflow and enlarged-text checks. The strongest external evidence is still limited to published third-party examples and official HMRC manual-table/source checks; direct HMRC interactive and recognised payroll-software comparisons remain outstanding.

This is an **internal validation milestone**, not payroll certification or release approval. Keep the PR draft and unmerged until the remaining high-priority scenarios and independent comparisons are resolved.
