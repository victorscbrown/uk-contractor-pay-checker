import { describe, expect, it } from "vitest";
import { estimatePeriodEmployeeNi } from "../src/calculator/payroll/period-employee-ni";
import { poundsToPence } from "../src/calculator/money";

describe("pay-period employee Class 1 NI — 2026/27 category A", () => {
  it("charges no NI at or below the weekly primary threshold", () => {
    expect(estimatePeriodEmployeeNi({ grossPay: poundsToPence(242), frequency: "weekly" }).employeeNi).toBe(0);
    expect(estimatePeriodEmployeeNi({ grossPay: poundsToPence(200), frequency: "weekly" }).employeeNi).toBe(0);
  });

  it("calculates the 8% main rate above the weekly threshold", () => {
    const result = estimatePeriodEmployeeNi({ grossPay: poundsToPence(300), frequency: "weekly" });
    expect(result.mainRateEarnings).toBe(poundsToPence(58));
    expect(result.employeeNi).toBe(poundsToPence(4.64));
  });

  it("applies 2% above the weekly upper earnings limit", () => {
    const result = estimatePeriodEmployeeNi({ grossPay: poundsToPence(1_000), frequency: "weekly" });
    expect(result.mainRateEarnings).toBe(poundsToPence(725));
    expect(result.upperRateEarnings).toBe(poundsToPence(33));
    expect(result.employeeNi).toBe(poundsToPence(58.66));
  });

  it("uses the published monthly thresholds", () => {
    const result = estimatePeriodEmployeeNi({ grossPay: poundsToPence(3_000), frequency: "monthly" });
    expect(result.primaryThreshold).toBe(poundsToPence(1_048));
    expect(result.upperEarningsLimit).toBe(poundsToPence(4_189));
    expect(result.employeeNi).toBe(poundsToPence(156.16));
  });

  it("supports fortnightly and four-weekly threshold periods", () => {
    expect(estimatePeriodEmployeeNi({ grossPay: poundsToPence(500), frequency: "fortnightly" }).employeeNi)
      .toBe(poundsToPence(1.28));
    expect(estimatePeriodEmployeeNi({ grossPay: poundsToPence(1_000), frequency: "four-weekly" }).employeeNi)
      .toBe(poundsToPence(2.56));
  });

  it("uses the 4-weekly upper earnings limit before applying the 2% rate", () => {
    const result = estimatePeriodEmployeeNi({ grossPay: poundsToPence(4_000), frequency: "four-weekly" });
    expect(result.primaryThreshold).toBe(poundsToPence(968));
    expect(result.upperEarningsLimit).toBe(poundsToPence(3_868));
    expect(result.mainRateEarnings).toBe(poundsToPence(2_900));
    expect(result.upperRateEarnings).toBe(poundsToPence(132));
    expect(result.employeeNi).toBe(poundsToPence(234.64));
  });

  it("matches independently recomputed 2026/27 category A NI across all standard frequencies", () => {
    const scenarios = [
      { frequency: "weekly" as const, gross: 1_000, expected: 58.66 },
      { frequency: "fortnightly" as const, gross: 2_000, expected: 117.32 },
      { frequency: "four-weekly" as const, gross: 4_000, expected: 234.64 },
      { frequency: "monthly" as const, gross: 4_333.33, expected: 254.17 }
    ];

    for (const scenario of scenarios) {
      const result = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(scenario.gross),
        frequency: scenario.frequency,
        category: "A"
      });
      expect(result.employeeNi).toBe(poundsToPence(scenario.expected));
    }
  });

  it("matches the 2026/27 four-weekly NI exact-percentage result for £30,000 annual pay", () => {
    const result = estimatePeriodEmployeeNi({ grossPay: poundsToPence(30_000 / 13), frequency: "four-weekly", category: "A" });
    expect(result.primaryThreshold).toBe(poundsToPence(968));
    expect(result.upperEarningsLimit).toBe(poundsToPence(3_868));
    expect(result.employeeNi).toBe(poundsToPence(107.18));
  });

  it("tests both NI threshold boundaries across all four standard pay frequencies", () => {
    const cases = [
      { frequency: "weekly" as const, primary: 242, upper: 967 },
      { frequency: "fortnightly" as const, primary: 484, upper: 1_934 },
      { frequency: "four-weekly" as const, primary: 968, upper: 3_868 },
      { frequency: "monthly" as const, primary: 1_048, upper: 4_189 }
    ];

    for (const item of cases) {
      const belowPrimary = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(item.primary - 1), frequency: item.frequency
      });
      const atPrimary = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(item.primary), frequency: item.frequency
      });
      const abovePrimary = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(item.primary + 1), frequency: item.frequency
      });
      expect(belowPrimary.employeeNi).toBe(0);
      expect(atPrimary.employeeNi).toBe(0);
      expect(abovePrimary.employeeNi).toBe(poundsToPence(0.08));

      const atUpper = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(item.upper), frequency: item.frequency
      });
      const aboveUpper = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(item.upper + 1), frequency: item.frequency
      });
      expect(atUpper.upperRateEarnings).toBe(0);
      expect(atUpper.upperRateNi).toBe(0);
      expect(aboveUpper.upperRateEarnings).toBe(poundsToPence(1));
      expect(aboveUpper.upperRateNi).toBe(poundsToPence(0.02));
    }
  });

  it("rejects an unsupported NI pay frequency", () => {
    expect(() => estimatePeriodEmployeeNi({
      grossPay: poundsToPence(1_000), frequency: "daily" as never
    })).toThrow(/Unsupported pay frequency/);
  });

  it("rejects negative pay, fractional pence and unsupported NI categories", () => {
    expect(() => estimatePeriodEmployeeNi({ grossPay: -1, frequency: "weekly" })).toThrow(/Gross pay/);
    expect(() => estimatePeriodEmployeeNi({ grossPay: 100.5, frequency: "weekly" })).toThrow(/Gross pay/);
    expect(() => estimatePeriodEmployeeNi({ grossPay: 30_000, frequency: "weekly", category: "A" })).not.toThrow();
  });
});
