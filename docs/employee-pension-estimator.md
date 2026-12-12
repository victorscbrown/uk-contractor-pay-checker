# Employee workplace pension estimator — 2026/27

## Scope

The employee pension estimator calculates indicative contributions on the statutory qualifying-earnings band. Defaults are 5% employee and 3% employer, giving an 8% combined contribution. Users can supply different rates where their umbrella or pension scheme uses different terms.

The 2026/27 annual band is £6,240 to £50,270. The pay-period limits used here are:

| Pay frequency | Lower limit | Upper limit | Automatic-enrolment trigger |
|---|---:|---:|---:|
| Weekly | £120 | £967 | £192 |
| Fortnightly | £240 | £1,934 | £384 |
| Four-weekly | £480 | £3,867 | £768 |
| Monthly | £520 | £4,189 | £833 |

Qualifying earnings are the portion of pensionable pay between the applicable lower and upper limits. They are not the same as the automatic-enrolment earnings trigger. The trigger helps determine eligibility; it is not the contribution band.

## Tax relief methods

- **Relief at source:** the estimator treats the employee's gross contribution as the pension amount, deducts 80% from take-home pay and displays the remaining 20% as basic-rate relief claimed by the provider.
- **Net pay arrangement:** the full gross employee contribution is deducted from pay before income tax; no separate basic-rate relief is added by the provider.

The estimator does not calculate the full income-tax saving under a net pay arrangement or additional relief due to higher-rate taxpayers under relief at source. Actual payroll and scheme treatment must be confirmed.

## Umbrella assignment-side employer pension input

The umbrella calculator has a separate advanced input labelled **Employer pension cost (% of gross)**. This is a user-supplied percentage of gross employment pay deducted from the assignment pot during assignment reconciliation. It is not calculated by the employee pension estimator, does not automatically apply the statutory qualifying-earnings band, and should only be entered where the umbrella confirms that employer pension cost is funded from the assignment rate.

The employee pension estimator's illustrative 3% employer contribution is not added again in the end-to-end umbrella pipeline. The pipeline sets that employer contribution to zero because the assignment-side employer pension cost is already reconciled. This avoids double counting, but means the assignment-side input and employee pension illustration are distinct assumptions and must not be conflated.

## Important limitations

- This module does not determine whether a worker must be automatically enrolled. Age, worker status, postponement, opt-in and opt-out rules are outside scope.
- Defaults represent the statutory minimum contribution structure for qualifying earnings, not every umbrella pension arrangement.
- Some schemes use a different definition of pensionable pay or a certification basis. The user must supply scheme-specific rates and should not assume qualifying earnings if the scheme uses another basis.
- Salary sacrifice, employer-only contributions, contribution caps, refunds, annual allowance/tapered annual allowance, and provider-specific rounding are not modelled.
- Relief at source assumes 20% basic-rate relief. Higher-rate/additional-rate relief and Scottish taxpayer adjustments are not calculated.

## Official references

- The Pensions Regulator, *Earnings thresholds*: 2026/27 qualifying earnings band and pay-period thresholds.
- Department for Work and Pensions, *Review of the Automatic Enrolment Earnings Trigger and Qualifying Earnings Band for 2026/27*: annual thresholds.
