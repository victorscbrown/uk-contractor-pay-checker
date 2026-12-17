# Calculation specification: umbrella PAYE, 2026/27

This document describes exactly what the engine in `src/engine` calculates, in what
order, and with which rounding rules. The website's "How we calculate" page is written
from it. Every rate comes from `src/data/rates/2026-27.json`; nothing is hard-coded.

## Units

- Money is integer **pence**. Rates are integer **basis points** (1bp = 0.01%).
- User input in pounds is converted once, on entry, with `poundsToPence` (half up).

## Inputs and defaults

| Input | Default | Notes |
| --- | --- | --- |
| Rate | required | Day or hourly rate; hourly needs hours per day |
| Days per week | required | 0.5 to 7 |
| Weeks worked per year | 46 | Allows for holidays and gaps between contracts |
| Pay frequency | weekly | Weekly or monthly payroll |
| Umbrella margin | required | Fixed per week or per month, or a percentage of assignment income |
| Tax code | 1257L | L, M, N, T, 0T, K, BR, D0-D3, NT; S and C prefixes; W1, M1, X suffixes |
| Region | England, Wales and NI | Scotland via the region setting or an S code |
| NI category | A | C for people over State Pension age |
| Pension | 5% employee, 3% employer, qualifying earnings, net pay arrangement | Also relief at source and salary sacrifice |
| Student loans | none | Plan 1, 2, 4 or 5, plus postgraduate |
| Apprenticeship Levy | on | 0.5%, passed on by most umbrellas |

## Order of calculation (one pay period)

**Stage 1: assignment reconciliation (employer side).** These are costs of employment,
not deductions from the worker's pay, and are shown separately.

1. Assignment income = rate x days (or hours) for the period. Monthly payroll uses
   weekly income x weeks worked / 12.
2. Less the umbrella margin for the period. A weekly margin on monthly payroll is
   converted with x 52 / 12, and the reverse with x 12 / 52.
3. The remainder must cover: gross pay, employer NI (15% above the secondary
   threshold), the Apprenticeship Levy (0.5% of gross pay) and the employer pension
   contribution. Because these are charged on gross pay, gross pay is **solved for**:
   the engine binary-searches the highest whole-penny gross pay whose total cost fits.
   Any pennies left over are reported as `unallocated` (always under 5p).
4. With salary sacrifice, the employee contribution is taken from contractual pay
   before NI, so employer NI is charged on the reduced pay.

**Stage 2: payroll (employee side).**

5. Gross pay includes rolled-up holiday pay at 12.07%, reported as
   `holidayPayIncluded`. It is part of gross pay, never added on top.
6. Employee pension on qualifying earnings (weekly £120-£967, monthly £520-£4,189):
   - net pay arrangement: deducted before tax;
   - relief at source: 80% deducted from net pay (the provider adds 20%);
   - salary sacrifice: already removed in step 4.
7. Income tax:
   - cumulative codes: annual taxable pay = taxable pay per period x periods worked,
     taxed on the annual bands, then divided evenly across the periods;
   - non-cumulative codes (W1, M1, X): allowance and bands divided by 52 or 12, and
     each period taxed on its own, so a part year pays more tax;
   - allowance = code number x 10 + 9 (HMRC pay adjustment);
   - Personal Allowance taper (£1 per £2 over £100,000) is applied only to the
     standard code, because HMRC normally changes the code instead;
   - K codes are capped at 50% of taxable pay (overriding limit).
8. Employee NI per period: 8% between the primary threshold and the upper earnings
   limit, 2% above (category A); none for category C.
9. Student loans per period: 9% above the plan threshold and 6% above the
   postgraduate threshold, on NI-able pay.
10. Net pay = gross pay - tax - employee NI - employee pension - student loans.

## Rounding rules

| Item | Rule |
| --- | --- |
| Employee and employer NI | Nearest penny, exact halves down (HMRC exact-percentage method) |
| Income tax | Down to the penny per band; period band limits rounded up to the pound |
| Student and postgraduate loans | Down to the whole pound |
| Pension contributions, levy, margin percentages | Nearest penny, halves up |
| Annual figures | Per-period figure x periods worked, nearest penny |

## Results

- `perPeriod` and `annual` payslip lines, which always reconcile to the penny
  (assignment income = margin + employer costs + gross + unallocated;
  gross = deductions + net).
- Take-home per week worked, per two weeks worked, per month (annual / 12, averaged
  over the weeks not worked) and per year.
- Retention (net as a share of assignment income), effective day rate, effective
  hourly rate, total pension contributions.
- Warnings: below National Living Wage, emergency code, taper applied, K-code limit,
  region taken from the code, pension below the auto-enrolment minimum, higher-rate
  relief at source to claim, margin larger than the rate.

## Known simplifications

1. **Even pay across the year.** Real cumulative PAYE depends on when in the tax year
   a contract starts and on pay from earlier jobs. The estimate assumes the year's
   pay is spread evenly over the weeks worked.
2. **Weekly versus monthly payroll with gaps.** Weekly payroll only incurs the margin
   and uses the NI and pension thresholds in weeks that are paid. Monthly payroll does
   so in all 12 months. At 46 weeks this can change annual take-home by a few hundred
   pounds; at 52 weeks the two agree to within £2. This is real payroll behaviour.
3. **Taper uses taxable pay** as a proxy for adjusted net income.
4. **No expenses.** Most umbrella workers are under supervision, direction or control
   and cannot claim travel and subsistence.

## Verification

| Check | Result |
| --- | --- |
| GOV.UK employee NI example: £1,000 a week costs £58.66 | Matches (`tests/deductions.test.ts`) |
| Hand-worked income tax at £50,270, £100,000, £110,000, £130,000 and Scotland £50,000 | Matches (`tests/incomeTax.test.ts`) |
| ContractorUK published retention: ~65% at £250/day, 60% at £400, 54% at £600 | Within 1.5 points (`tests/calculate.test.ts`) |
| Benchmark grid £150-£1,000/day, weekly and monthly | Reconciles to the penny; take-home rises with rate (`tests/grid.test.ts`) |

Still to do before launch (README requirement): compare the grid against HMRC's
"Work out pay from an umbrella company" tool and real umbrella payslips, and record
the results here.

## Annual update

1. Add `src/data/rates/YYYY-YY.json` from HMRC's "Rates and thresholds for employers"
   page (published around January) and the Scottish Budget.
2. Register it in `src/engine/rates.ts`.
3. Add hand-worked tests for the new year, then switch `DEFAULT_TAX_YEAR` on 6 April.
