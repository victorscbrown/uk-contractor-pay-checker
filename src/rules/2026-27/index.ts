/**
 * 2026/27 statutory baseline, effective 6 April 2026 to 5 April 2027.
 * Source references are official HMRC/GOV.UK publications listed in docs.
 * Annualised estimates only: these constants do not reproduce payroll-period
 * threshold rounding, tax-code operation or cumulative PAYE.
 */
export const TAX_YEAR_2026_27 = {
  start: "2026-04-06",
  end: "2027-04-05",
  personalAllowance: 1_257_000,
  personalAllowanceTaperStarts: 10_000_000,
  ni: {
    employeePrimaryThresholdAnnual: 1_257_000,
    employeeUpperEarningsLimitAnnual: 5_027_000,
    employerSecondaryThresholdAnnual: 500_000,
    employeeMainRate: 8,
    employeeUpperRate: 2,
    employerRate: 15
  },
  rUKBands: [
    { width: 3_770_000, rate: 20 },
    { width: 8_744_000, rate: 40 },
    { width: Number.POSITIVE_INFINITY, rate: 45 }
  ],
  scotlandBands: [
    { width: 396_700, rate: 19 },
    { width: 1_298_900, rate: 20 },
    { width: 1_413_600, rate: 21 },
    { width: 3_133_800, rate: 42 },
    { width: 6_271_000, rate: 45 },
    { width: Number.POSITIVE_INFINITY, rate: 48 }
  ]
} as const;
