# 2026/27 rule sources

Official sources checked for the initial baseline on 11 December 2026:

- HMRC, Income Tax rates and allowances: https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past
  - Personal Allowance £12,570; taper begins above £100,000.
  - rUK bands: 20% on first £37,700 taxable, 40% to £125,140, then 45%.
  - Scotland: 19%, 20%, 21%, 42%, 45%, 48% with 2026/27 taxable-income band widths encoded in the rules module.
- HMRC, Rates and thresholds for employers 2026 to 2027: https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
  - Category A employee NI: 8% between £12,570 and £50,270; 2% above.
  - Standard employer NI: 15% above £5,000 annual secondary threshold.
  - Weekly thresholds: employee primary £242; upper earnings limit £967; employer secondary £96.
  - Monthly thresholds: employee primary £1,048; upper earnings limit £4,189; employer secondary £417.
- HMRC, student loan and postgraduate loan recovery thresholds: included in the employer rates guidance above. Student loan thresholds are not yet implemented in code.

Rule values must be reviewed whenever HMRC publishes a correction or new tax-year rates. The rules module must remain versioned by tax year and effective date.
