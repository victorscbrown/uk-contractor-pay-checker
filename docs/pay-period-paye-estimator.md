# Pay-period PAYE estimator — Phase 1.1

This module adds indicative weekly, fortnightly, four-weekly and monthly PAYE Income Tax estimates for 2026/27.

## Supported tax codes

- Numeric allowance codes such as 1257L, with optional S (Scotland) or C (Wales) prefix.
- BR, D0, D1, 0T and NT.
- Cumulative and non-cumulative (week 1/month 1 style) calculation modes selected explicitly by the caller.

## Calculation method

For cumulative operation, the estimator calculates an indicative tax liability on year-to-date gross pay using the cumulative fraction of annual allowances and bands, then subtracts Income Tax already deducted earlier in the tax year.

For non-cumulative operation, it applies the relevant fraction of annual allowances and bands to the current pay period only.

This is a transparent estimate, not a certified implementation of HMRC's PAYE tables. In particular, HMRC rounds tax-table thresholds and deductions according to published tables and payroll rules. This module does not yet implement week 53, 27th fortnightly payday, 14th four-weekly payday, K codes, previous-employer pay/tax, tax code notices, tax relief adjustments, or every suffix and special code.

The official HMRC employer guide explains period-specific PAYE table use, cumulative operation and special period handling: https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions

Before launch, compare this estimator against HMRC Basic PAYE Tools or payroll software across a controlled test matrix and have the results reviewed by a payroll specialist.
