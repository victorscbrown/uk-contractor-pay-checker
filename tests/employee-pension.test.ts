import { describe, expect, it } from "vitest";
import { estimateEmployeePension } from "../src/calculator/payroll/employee-pension";
import { poundsToPence } from "../src/calculator/money";

describe("2026/27 employee workplace pension estimator", () => {
  it("calculates minimum contributions on monthly qualifying earnings", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(3_000),
      frequency: "monthly"
    });
    expect(result.lowerQualifyingEarningsLimit).toBe(poundsToPence(520));
    expect(result.upperQualifyingEarningsLimit).toBe(poundsToPence(4_189));
    expect(result.qualifyingEarnings).toBe(poundsToPence(2_480));
    expect(result.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(result.employeePayrollDeduction).toBe(poundsToPence(99.20));
    expect(result.basicRateTaxRelief).toBe(poundsToPence(24.80));
    expect(result.employerContribution).toBe(poundsToPence(74.40));
    expect(result.totalPensionContribution).toBe(poundsToPence(198.40));
  });

  it("uses the full employee contribution as the net-pay payroll deduction", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(3_000),
      frequency: "monthly",
      taxReliefMethod: "net-pay"
    });
    expect(result.employeePayrollDeduction).toBe(poundsToPence(124));
    expect(result.basicRateTaxRelief).toBe(0);
  });

  it("applies the published weekly, fortnightly and four-weekly band limits", () => {
    const expected = [
      ["weekly", 120, 967],
      ["fortnightly", 240, 1_934],
      ["four-weekly", 480, 3_867]
    ] as const;
    for (const [frequency, lower, upper] of expected) {
      const result = estimateEmployeePension({
        pensionablePay: poundsToPence(6_000),
        frequency,
        employeeRatePercent: 0,
        employerRatePercent: 0
      });
      expect(result.lowerQualifyingEarningsLimit).toBe(poundsToPence(lower));
      expect(result.upperQualifyingEarningsLimit).toBe(poundsToPence(upper));
      expect(result.qualifyingEarnings).toBe(poundsToPence(upper - lower));
    }
  });

  it("returns zero qualifying earnings below the lower band", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(500),
      frequency: "monthly"
    });
    expect(result.qualifyingEarnings).toBe(0);
    expect(result.totalPensionContribution).toBe(0);
  });

  it("caps qualifying earnings at the upper band", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(6_000),
      frequency: "monthly"
    });
    expect(result.qualifyingEarnings).toBe(poundsToPence(4_189 - 520));
  });

  it("supports scheme-specific contribution rates and rejects invalid inputs", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(3_000),
      frequency: "monthly",
      employeeRatePercent: 6,
      employerRatePercent: 4
    });
    expect(result.grossEmployeeContribution).toBe(poundsToPence(148.80));
    expect(result.employerContribution).toBe(poundsToPence(99.20));
    expect(() => estimateEmployeePension({
      pensionablePay: -1,
      frequency: "monthly"
    })).toThrow(/Pensionable pay/);
    expect(() => estimateEmployeePension({
      pensionablePay: 100_000,
      frequency: "monthly",
      employeeRatePercent: 101
    })).toThrow(/between 0 and 100/);
  });
});
