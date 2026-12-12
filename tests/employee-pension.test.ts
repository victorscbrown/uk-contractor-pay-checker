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

  it("reproduces qualifying-earnings contribution arithmetic across all supported pay frequencies", () => {
    const cases = [
      { frequency: "weekly", pay: 200, qualifying: 80, employeeGross: 4, employeeNet: 3.2, relief: 0.8, employer: 2.4 },
      { frequency: "fortnightly", pay: 500, qualifying: 260, employeeGross: 13, employeeNet: 10.4, relief: 2.6, employer: 7.8 },
      { frequency: "four-weekly", pay: 1_000, qualifying: 520, employeeGross: 26, employeeNet: 20.8, relief: 5.2, employer: 15.6 },
      { frequency: "monthly", pay: 3_000, qualifying: 2_480, employeeGross: 124, employeeNet: 99.2, relief: 24.8, employer: 74.4 }
    ] as const;
    for (const scenario of cases) {
      const result = estimateEmployeePension({
        pensionablePay: poundsToPence(scenario.pay),
        frequency: scenario.frequency
      });
      expect(result.qualifyingEarnings).toBe(poundsToPence(scenario.qualifying));
      expect(result.grossEmployeeContribution).toBe(poundsToPence(scenario.employeeGross));
      expect(result.employeePayrollDeduction).toBe(poundsToPence(scenario.employeeNet));
      expect(result.basicRateTaxRelief).toBe(poundsToPence(scenario.relief));
      expect(result.employerContribution).toBe(poundsToPence(scenario.employer));
    }
  });

  it("matches the published £250 weekly qualifying-earnings pension example", () => {
    const result = estimateEmployeePension({
      pensionablePay: poundsToPence(250),
      frequency: "weekly"
    });
    expect(result.qualifyingEarnings).toBe(poundsToPence(130));
    expect(result.grossEmployeeContribution).toBe(poundsToPence(6.50));
    expect(result.employeePayrollDeduction).toBe(poundsToPence(5.20));
    expect(result.basicRateTaxRelief).toBe(poundsToPence(1.30));
    expect(result.employerContribution).toBe(poundsToPence(3.90));
    expect(result.totalPensionContribution).toBe(poundsToPence(10.40));
  });


  it("tests both sides of the qualifying-earnings band boundaries for every pay frequency", () => {
    const bands = [
      { frequency: "weekly", lower: 12_000, upper: 96_700 },
      { frequency: "fortnightly", lower: 24_000, upper: 193_400 },
      { frequency: "four-weekly", lower: 48_000, upper: 386_700 },
      { frequency: "monthly", lower: 52_000, upper: 418_900 }
    ] as const;

    for (const band of bands) {
      const estimate = (pensionablePay: number) => estimateEmployeePension({
        pensionablePay,
        frequency: band.frequency,
        employeeRatePercent: 0,
        employerRatePercent: 0
      });

      expect(estimate(band.lower - 1).qualifyingEarnings).toBe(0);
      expect(estimate(band.lower).qualifyingEarnings).toBe(0);
      expect(estimate(band.lower + 1).qualifyingEarnings).toBe(1);
      expect(estimate(band.upper).qualifyingEarnings).toBe(band.upper - band.lower);
      expect(estimate(band.upper + 1).qualifyingEarnings).toBe(band.upper - band.lower);
    }
  });

});
