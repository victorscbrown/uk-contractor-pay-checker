import { percentageOf, type Pence } from "../money";

export type NiPayFrequency = "weekly" | "fortnightly" | "four-weekly" | "monthly";

export interface PeriodEmployeeNiInput {
  grossPay: Pence;
  frequency: NiPayFrequency;
  /** Standard NI category A only. Other categories require separate statutory rates. */
  category?: "A";
}

export interface PeriodEmployeeNiResult {
  grossPay: Pence;
  primaryThreshold: Pence;
  upperEarningsLimit: Pence;
  mainRateEarnings: Pence;
  upperRateEarnings: Pence;
  mainRateNi: Pence;
  upperRateNi: Pence;
  employeeNi: Pence;
  category: "A";
  frequency: NiPayFrequency;
  warnings: string[];
}

const THRESHOLDS: Record<NiPayFrequency, { primary: Pence; upper: Pence }> = {
  weekly: { primary: 24_200, upper: 96_700 },
  fortnightly: { primary: 48_400, upper: 193_400 },
  "four-weekly": { primary: 96_700, upper: 386_700 },
  monthly: { primary: 104_800, upper: 418_900 }
};

/**
 * Indicative employee Class 1 NI for a single standard pay period, category A.
 * Uses HMRC's published 2026/27 standard period thresholds and rounds each
 * percentage result to the nearest penny. Irregular/additional periods,
 * directors, deferment and other NI categories are outside this estimator.
 */
export function estimatePeriodEmployeeNi(input: PeriodEmployeeNiInput): PeriodEmployeeNiResult {
  const { grossPay, frequency } = input;
  if (!Number.isSafeInteger(grossPay) || grossPay < 0) {
    throw new RangeError("Gross pay must be a non-negative integer number of pence");
  }
  if (input.category !== undefined && input.category !== "A") {
    throw new RangeError("Only National Insurance category A is supported");
  }
  const thresholds = THRESHOLDS[frequency];
  if (!thresholds) throw new RangeError("Unsupported pay frequency");

  const mainRateEarnings = Math.max(0, Math.min(grossPay, thresholds.upper) - thresholds.primary);
  const upperRateEarnings = Math.max(0, grossPay - thresholds.upper);
  const mainRateNi = percentageOf(mainRateEarnings, 8);
  const upperRateNi = percentageOf(upperRateEarnings, 2);

  return {
    grossPay,
    primaryThreshold: thresholds.primary,
    upperEarningsLimit: thresholds.upper,
    mainRateEarnings,
    upperRateEarnings,
    mainRateNi,
    upperRateNi,
    employeeNi: mainRateNi + upperRateNi,
    category: "A",
    frequency,
    warnings: ["Indicative category A estimate only; special payroll cases and HMRC payroll rounding may differ."]
  };
}
