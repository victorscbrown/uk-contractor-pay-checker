import { describe, expect, it } from "vitest";
import { estimatePayeIncomeTax, type PayFrequency } from "../src/calculator/payroll/paye-income-tax";
import { poundsToPence } from "../src/calculator/money";

/**
 * Independent periodised band fixtures for 2026/27.
 *
 * Expected values were calculated separately from the implementation using
 * HMRC's published annual taxable-income bands, divided by 52, 26, 13 or 12
 * periods, followed by the published whole-pound taxable-pay and downward
 * penny rounding sequence. 0T isolates the rate-band calculation from
 * personal-allowance/free-pay construction.
 *
 * These are arithmetic regression fixtures, not outputs from HMRC's live
 * calculator or a commercial payroll engine.
 */
const high-bandCases: Array<{
  frequency: PayFrequency;
  gross: number;
  englandExpected: number;
  scotlandExpected: number;
}> = [
  { frequency: "weekly", gross: 2_500, englandExpected: 859.67, scotlandExpected: 962.19 },
  { frequency: "fortnightly", gross: 5_000, englandExpected: 1_719.34, scotlandExpected: 1_924.39 },
  { frequency: "four-weekly", gross: 10_000, englandExpected: 3_438.69, scotlandExpected: 3_848.79 },
  { frequency: "monthly", gross: 11_000, englandExpected: 3_800.25, scotlandExpected: 4_249.52 }
];

describe("2026/27 PAYE rate-band periodisation matrix", () => {
  it.each(high-bandCases)(
    "$frequency: applies all England/NI/Wales main-rate bands to a high taxable-pay period",
    ({ frequency, gross, englandExpected }) => {
      const result = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(gross),
        frequency,
        periodNumber: 1,
        jurisdiction: "england",
        taxCode: "0T",
        basis: "non-cumulative"
      });

      expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(englandExpected));
    }
  );

  it.each(high-bandCases)(
    "$frequency: applies the Scottish starter-to-top-rate bands to a high taxable-pay period",
    ({ frequency, gross, scotlandExpected }) => {
      const result = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(gross),
        frequency,
        periodNumber: 1,
        jurisdiction: "scotland",
        taxCode: "S0T",
        basis: "non-cumulative"
      });

      expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(scotlandExpected));
    }
  );

  it.each(high-bandCases)(
    "$frequency: C-prefixed Welsh code follows the 2026/27 main rates",
    ({ frequency, gross, englandExpected }) => {
      const result = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(gross),
        frequency,
        periodNumber: 1,
        jurisdiction: "scotland",
        taxCode: "C0T",
        basis: "non-cumulative"
      });

      expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(englandExpected));
    }
  );
});
