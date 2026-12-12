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
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(392.59));
  });

  it("uses the full 2026/27 Scottish advanced-rate band before the top rate", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(15_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "scotland", taxCode: "S1257L", basis: "non-cumulative"
    });
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(5_666.72));
  });

  it("rejects invalid year-to-date monetary inputs and unsupported frequencies", () => {
    const base = {
      currentPeriodGrossPay: poundsToPence(2_000), frequency: "monthly" as const, periodNumber: 1,
      jurisdiction: "england" as const, taxCode: "1257L", basis: "cumulative" as const,
      grossPayToDate: poundsToPence(2_000)
    };
    expect(() => estimatePayeIncomeTax({ ...base, taxPaidToDate: -1 })).toThrow(/Tax paid to date/);
    expect(() => estimatePayeIncomeTax({ ...base, grossPayToDate: 1.5 })).toThrow(/Gross pay to date/);
    expect(() => estimatePayeIncomeTax({ ...base, frequency: "daily" as never })).toThrow(/pay frequency/);
  });

  it("rejects unsupported tax-code suffixes instead of treating them as an L code", () => {
    const base = {
      currentPeriodGrossPay: poundsToPence(3_000),
      frequency: "monthly" as const,
      periodNumber: 1,
      jurisdiction: "england" as const,
      basis: "non-cumulative" as const
    };
    for (const taxCode of ["1257M", "1257N", "1257T", "1257Y", "S1257M"]) {
      expect(() => estimatePayeIncomeTax({ ...base, taxCode }))
        .toThrow(/Unsupported tax-code suffix/);
    }
    expect(estimatePayeIncomeTax({ ...base, taxCode: "1257L" }).estimatedTaxThisPeriod)
      .toBe(poundsToPence(390.50));
  });

  it("supports BR and NT codes and rejects K codes", () => {
    const base = { currentPeriodGrossPay: poundsToPence(2_000), frequency: "monthly" as const, periodNumber: 1, jurisdiction: "england" as const, basis: "non-cumulative" as const };
    expect(estimatePayeIncomeTax({ ...base, taxCode: "BR" }).estimatedTaxThisPeriod).toBe(poundsToPence(400));
    expect(estimatePayeIncomeTax({ ...base, taxCode: "NT" }).estimatedTaxThisPeriod).toBe(0);
    expect(() => estimatePayeIncomeTax({ ...base, taxCode: "K100" })).toThrow(/K codes/);
  });

  it("requires prior tax paid for cumulative periods after period 1", () => {
    expect(() => estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), grossPayToDate: poundsToPence(6_000),
      frequency: "monthly", periodNumber: 2, jurisdiction: "england",
      taxCode: "1257L", basis: "cumulative"
    })).toThrow(/taxPaidToDate/);
  });

  it("rejects unsupported 53rd, 27th and 14th standard-frequency paydays", () => {
    const base = {
      currentPeriodGrossPay: poundsToPence(2_000),
      jurisdiction: "england" as const,
      taxCode: "1257L",
      basis: "non-cumulative" as const
    };
    expect(() => estimatePayeIncomeTax({
      ...base, frequency: "weekly", periodNumber: 53
    })).toThrow(/Period number/);
    expect(() => estimatePayeIncomeTax({
      ...base, frequency: "fortnightly", periodNumber: 27
    })).toThrow(/Period number/);
    expect(() => estimatePayeIncomeTax({
      ...base, frequency: "four-weekly", periodNumber: 14
    })).toThrow(/Period number/);
  });

  it("requires year-to-date pay for cumulative operation", () => {
    expect(() => estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(2_000), frequency: "weekly", periodNumber: 1,
      jurisdiction: "england", taxCode: "1257L", basis: "cumulative"
    })).toThrow(/grossPayToDate/);
  });

  it("calculates cumulative monthly PAYE through the third period", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(9_000),
      taxPaidToDate: poundsToPence(781),
      frequency: "monthly",
      periodNumber: 3,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(1_171.50));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.50));
  });

  it("calculates cumulative weekly PAYE when earnings cross into the higher-rate band", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(1_000),
      grossPayToDate: poundsToPence(13_000),
      taxPaidToDate: poundsToPence(1_899.69),
      frequency: "weekly",
      periodNumber: 13,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(2_058));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(158.31));
  });

  it("calculates cumulative Scottish PAYE through month six", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(18_000),
      taxPaidToDate: poundsToPence(1_962.95),
      frequency: "monthly",
      periodNumber: 6,
      jurisdiction: "scotland",
      taxCode: "S1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(2_355.54));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(392.59));
  });

});
