# Pay-period employee National Insurance estimator

## Implemented

The 2026/27 estimator calculates employee Class 1 National Insurance for standard category A pay in weekly, fortnightly, four-weekly and monthly payrolls.

| Pay frequency | Primary threshold | Upper earnings limit |
|---|---:|---:|
| Weekly | £242 | £967 |
| Fortnightly | £484 | £1,934 |
| Four-weekly | £968 | £3,868 |
| Monthly | £1,048 | £4,189 |

Rates: 8% on earnings above the primary threshold up to the upper earnings limit; 2% above the upper earnings limit.

## Limitations

This is a standard-period estimator, not a full payroll implementation. It currently excludes NI categories other than A, directors' annual method, deferment, irregular/additional pay periods, multiple employments and special payroll cases. It does not yet model employer NI in the pay-period calculator. Outputs are estimates and must be independently reconciled against HMRC payroll guidance/software before production claims are made.

For four-weekly NI, the exact-percentage method uses four times the weekly thresholds, rounded up to whole pounds: £242 × 4 = £968 and £967 × 4 = £3,868. HMRC also permits dividing pay by four, applying the weekly NI table and multiplying the result by four. These are not the separate pension qualifying-earnings limits (£967 and £3,867). See GOV.UK, *Rates and thresholds for employers 2026 to 2027* and *Employer further guide to PAYE and National Insurance contributions*.
