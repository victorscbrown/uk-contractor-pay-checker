import { percentageOf, type Pence } from "../money";

export type PensionPayFrequency = "weekly" | "fortnightly" | "four-weekly" | "monthly";
export type PensionTaxReliefMethod = "net-pay" | "relief-at-source";

export interface EmployeePensionInput {
  /** Gross pensionable pay for this pay reference period, in pence. */
  pensionablePay: Pence;
  frequency: PensionPayFrequency;
  /** Employee contribution as a percentage of qualifying earnings. Defaults to 5%. */
  employeeRatePercent?: number;
  /** Employer contribution as a percentage of qualifying earnings. Defaults to 3%. */
  employerRatePercent?: number;
  /** Net pay arrangement or relief at source. Defaults to relief at source. */
  taxReliefMethod?: PensionTaxReliefMethod;
}

export interface EmployeePensionResult {
  pensionablePay: Pence;
  frequency: PensionPayFrequency;
  lowerQualifyingEarningsLimit: Pence;
  upperQualifyingEarningsLimit: Pence;
  qualifyingEarnings: Pence;
  employeeRatePercent: number;
  employerRatePercent: number;
  grossEmployeeContribution: Pence;
  employeePayrollDeduction: Pence;
  basicRateTaxRelief: Pence;
  employerContribution: Pence;
  totalPensionContribution: Pence;
  taxReliefMethod: PensionTaxReliefMethod;
  warnings: string[];
}

const PERIOD_BANDS: Record<PensionPayFrequency, { lower: Pence; upper: Pence; trigger: Pence }> = {
  weekly: { lower: 12_000, upper: 96_700, trigger: 19_200 },
  fortnightly: { lower: 24_000, upper: 193_400, trigger: 38_400 },
  "four-weekly": { lower: 48_000, upper: 386_700, trigger: 76_800 },
  monthly: { lower: 52_000, upper: 418_900, trigger: 83_300 }
};

/** Statutory 2026/27 qualifying earnings band for one pay period. */
export function qualifyingEarningsBand(frequency: PensionPayFrequency): { lower: Pence; upper: Pence } {
  const band = PERIOD_BANDS[frequency];
  if (!band) throw new RangeError("Unsupported pension pay frequency");
  return { lower: band.lower, upper: band.upper };
}

function validateRate(rate: number, name: string): void {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new RangeError(`${name} must be between 0 and 100 percent`);
  }
}

/**
 * Indicative 2026/27 workplace pension estimate on the statutory qualifying
 * earnings band. Defaults to the minimum 5% employee / 3% employer rates.
 * This does not decide legal enrolment status or model scheme-specific rules.
 */
export function estimateEmployeePension(input: EmployeePensionInput): EmployeePensionResult {
  const { pensionablePay, frequency } = input;
  if (!Number.isSafeInteger(pensionablePay) || pensionablePay < 0) {
    throw new RangeError("Pensionable pay must be a non-negative integer number of pence");
  }
  const band = PERIOD_BANDS[frequency];
  if (!band) throw new RangeError("Unsupported pay frequency");

  const employeeRatePercent = input.employeeRatePercent ?? 5;
  const employerRatePercent = input.employerRatePercent ?? 3;
  validateRate(employeeRatePercent, "Employee contribution rate");
  validateRate(employerRatePercent, "Employer contribution rate");

  const taxReliefMethod = input.taxReliefMethod ?? "relief-at-source";
  if (taxReliefMethod !== "net-pay" && taxReliefMethod !== "relief-at-source") {
    throw new RangeError("Unsupported pension tax relief method");
  }

  const qualifyingEarnings = Math.max(0, Math.min(pensionablePay, band.upper) - band.lower);
  const grossEmployeeContribution = percentageOf(qualifyingEarnings, employeeRatePercent);
  const basicRateTaxRelief = taxReliefMethod === "relief-at-source"
    ? percentageOf(grossEmployeeContribution, 20)
    : 0;
  const employeePayrollDeduction = taxReliefMethod === "relief-at-source"
    ? grossEmployeeContribution - basicRateTaxRelief
    : grossEmployeeContribution;
  const employerContribution = percentageOf(qualifyingEarnings, employerRatePercent);

  return {
    pensionablePay,
    frequency,
    lowerQualifyingEarningsLimit: band.lower,
    upperQualifyingEarningsLimit: band.upper,
    qualifyingEarnings,
    employeeRatePercent,
    employerRatePercent,
    grossEmployeeContribution,
    employeePayrollDeduction,
    basicRateTaxRelief,
    employerContribution,
    totalPensionContribution: grossEmployeeContribution + employerContribution,
    taxReliefMethod,
    warnings: [
      "Uses the 2026/27 statutory qualifying earnings band and illustrative contribution rates; actual scheme rules may use a different pensionable-pay basis or rates.",
      "Relief at source assumes the pension provider claims 20% basic-rate relief. Additional higher-rate relief, Scottish taxpayer adjustments and annual allowance limits are not calculated.",
      "The £10,000 automatic-enrolment trigger is an eligibility test, not the qualifying-earnings calculation. Opt-in, postponement, age and worker-status rules are not assessed.",
      "Salary sacrifice, employer-only contributions, contribution caps, refunds and provider-specific rounding are not modelled."
    ]
  };
}
