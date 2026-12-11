import { describe, expect, it } from "vitest";
import { estimatePayeIncomeTax } from "../src/calculator/payroll/paye-income-tax";
import { poundsToPence } from "../src/calculator/money";

describe("pay-period PAYE Income Tax estimator", () => {
  it("estimates monthly non-cumulative tax using a monthly allowance", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "england", taxCode: "1257L", basis: "non-cumulative"
    });
    expect(result.periodAllowance).toBe(poundsToPence(1_047.5));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.5));
  });

  it("calculates cumulative liability then subtracts tax already paid", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), grossPayToDate: poundsToPence(6_000),
      taxPaidToDate: poundsToPence(390.5), frequency: "monthly", periodNumber: 2,
      jurisdiction: "england", taxCode: "1257L", basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(781));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.5));
  });

  it("uses Scottish rates when an S tax code is supplied", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "england", taxCode: "S1257L", basis: "non-cumulative"
    });
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(385.27));
  });

  it("supports BR and NT codes and rejects K codes", () => {
    const base = { currentPeriodGrossPay: poundsToPence(2_000), frequency: "monthly" as const, periodNumber: 1, jurisdiction: "england" as const, basis: "non-cumulative" as const };
    expect(estimatePayeIncomeTax({ ...base, taxCode: "BR" }).estimatedTaxThisPeriod).toBe(poundsToPence(400));
    expect(estimatePayeIncomeTax({ ...base, taxCode: "NT" }).estimatedTaxThisPeriod).toBe(0);
    expect(() => estimatePayeIncomeTax({ ...base, taxCode: "K100" })).toThrow(/K codes/);
  });

  it("requires year-to-date pay for cumulative operation", () => {
    expect(() => estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(2_000), frequency: "weekly", periodNumber: 1,
      jurisdiction: "england", taxCode: "1257L", basis: "cumulative"
    })).toThrow(/grossPayToDate/);
  });
});
