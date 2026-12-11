# Pay-period employee National Insurance estimator

## Implemented

The 2026/27 estimator calculates employee Class 1 National Insurance for standard category A pay in weekly, fortnightly, four-weekly and monthly payrolls.

| Pay frequency | Primary threshold | Upper earnings limit |
|---|---:|---:|
| Weekly | £242 | £967 |
| Fortnightly | £484 | £1,934 |
| Four-weekly | £967 | £3,867 |
| Monthly | £1,048 | £4,189 |

Rates: 8% on earnings above the primary threshold up to the upper earnings limit; 2% above the upper earnings limit.

## Limitations

This is a standard-period estimator, not a full payroll implementation. It currently excludes NI categories other than A, directors' annual method, deferment, irregular/additional pay periods, multiple employments and special payroll cases. It does not yet model employer NI in the pay-period calculator. Outputs are estimates and must be independently reconciled against HMRC payroll guidance/software before production claims are made.

The threshold values are the published HMRC 2026/27 payroll-period figures. See GOV.UK, *Rates and thresholds for employers 2026 to 2027* and *Employer further guide to PAYE and National Insurance contributions*.
