# Pay-period PAYE estimator — Phase 1.1

This module adds indicative weekly, fortnightly, four-weekly and monthly PAYE Income Tax estimates for 2026/27.

## Supported tax codes

- Numeric allowance codes with no suffix or the standard **L** suffix, such as 1257 or 1257L.
- Optional **S** (Scotland) or **C** (Wales) prefix on supported numeric codes.
- BR, D0, D1, 0T and NT.

Numeric codes with suffixes **M, N, T, Y or other special suffixes are rejected**. These suffixes can reflect marriage allowance transfers, reduced personal allowances or other tax-code treatment; they must not be silently treated as an ordinary L code. K codes and other special codes are not supported.

- Cumulative and non-cumulative (week 1/month 1 style) calculation modes selected explicitly by the caller.

## Calculation method

For cumulative operation, the estimator calculates an indicative tax liability on year-to-date gross pay using the cumulative fraction of annual allowances and bands, then subtracts Income Tax already deducted earlier in the tax year. From period 2 onwards, the caller must supply year-to-date tax already paid; the estimator rejects missing history rather than assuming it is zero.

For non-cumulative operation, it applies the relevant fraction of annual allowances and bands to the current pay period only.

The 2026/27 Scottish taxable-income bands are £3,967 at 19%, £12,989 at 20%, £14,136 at 21%, £31,338 at 42%, £62,710 at 45%, then 48%. The advanced-rate width is £62,710, not £50,140; this is covered by a high-income regression test. Official rates: https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027.

This is a transparent estimate, not a certified implementation of HMRC's PAYE tables. In particular, HMRC rounds tax-table thresholds and deductions according to published tables and payroll rules. This module does not yet implement week 53, 27th fortnightly payday, 14th four-weekly payday, K codes, M/N/T/Y or other special suffixes, previous-employer pay/tax, tax code notices, tax relief adjustments, or every special code.

The official HMRC employer guide explains period-specific PAYE table use, cumulative operation and special period handling: https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions

Before launch, compare this estimator against HMRC Basic PAYE Tools or payroll software across a controlled test matrix and have the results reviewed by a payroll specialist.
