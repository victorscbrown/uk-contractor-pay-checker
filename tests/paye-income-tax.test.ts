import { describe, expect, it } from "vitest";
import { estimatePayeIncomeTax } from "../src/calculator/payroll/paye-income-tax";
import { poundsToPence } from "../src/calculator/money";

describe("pay-period PAYE Income Tax estimator", () => {
  it("estimates monthly non-cumulative tax using a monthly allowance", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "england", taxCode: "1257L", basis: "non-cumulative"
    });
    expect(result.periodAllowance).toBe(poundsToPence(1_048.26));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.2));
  });

  it("discloses the limitations that apply to cumulative PAYE estimates", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), grossPayToDate: poundsToPence(6_000),
      taxPaidToDate: poundsToPence(390.2), frequency: "monthly", periodNumber: 2,
      jurisdiction: "england", taxCode: "1257L", basis: "cumulative"
    });
    expect(result.warnings).toContain(
      "PAYE limitations: K codes, M/N/T and other special suffixes, prior-employer adjustments, special tax-code notices, week 53, extra fortnightly or four-weekly paydays and the statutory PAYE deduction cap are not modelled."
    );
    expect(result.warnings.some(warning => warning.includes("Cumulative PAYE assumes the supplied year-to-date gross pay"))).toBe(true);
  });

  it("calculates cumulative liability then subtracts tax already paid", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), grossPayToDate: poundsToPence(6_000),
      taxPaidToDate: poundsToPence(390.2), frequency: "monthly", periodNumber: 2,
      jurisdiction: "england", taxCode: "1257L", basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(780.6));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.4));
  });

  it("uses Scottish rates when an S tax code is supplied", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "england", taxCode: "S1257L", basis: "non-cumulative"
    });
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(392.27));
  });

  it("uses the full 2026/27 Scottish advanced-rate band before the top rate", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(15_000), frequency: "monthly", periodNumber: 1,
      jurisdiction: "scotland", taxCode: "S1257L", basis: "non-cumulative"
    });
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(5_666));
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
      .toBe(poundsToPence(390.20));
  });

  it("supports BR and NT codes and rejects K codes", () => {
    const base = { currentPeriodGrossPay: poundsToPence(2_000), frequency: "monthly" as const, periodNumber: 1, jurisdiction: "england" as const, basis: "non-cumulative" as const };
    expect(estimatePayeIncomeTax({ ...base, taxCode: "BR" }).estimatedTaxThisPeriod).toBe(poundsToPence(400));
    expect(estimatePayeIncomeTax({ ...base, taxCode: "NT" }).estimatedTaxThisPeriod).toBe(0);
    expect(() => estimatePayeIncomeTax({ ...base, taxCode: "K100" })).toThrow(/K codes/);
  });

  it("covers D0, D1 and 0T codes with their documented flat-rate or zero-allowance treatment", () => {
    const base = {
      currentPeriodGrossPay: poundsToPence(3_000),
      frequency: "monthly" as const,
      periodNumber: 1,
      jurisdiction: "england" as const,
      basis: "non-cumulative" as const
    };
    expect(estimatePayeIncomeTax({ ...base, taxCode: "D0" }).estimatedTaxThisPeriod)
      .toBe(poundsToPence(1_200));
    expect(estimatePayeIncomeTax({ ...base, taxCode: "D1" }).estimatedTaxThisPeriod)
      .toBe(poundsToPence(1_350));
    const zeroAllowance = estimatePayeIncomeTax({ ...base, taxCode: "0T" });
    expect(zeroAllowance.periodAllowance).toBe(0);
    expect(zeroAllowance.estimatedTaxThisPeriod).toBe(poundsToPence(600));
  });

  it("honours the Welsh C prefix and keeps BR flat-rate treatment", () => {
    const base = {
      currentPeriodGrossPay: poundsToPence(3_000),
      frequency: "monthly" as const,
      periodNumber: 1,
      jurisdiction: "scotland" as const,
      basis: "non-cumulative" as const
    };
    expect(estimatePayeIncomeTax({ ...base, taxCode: "C1257L" }).estimatedTaxThisPeriod)
      .toBe(poundsToPence(390.20));
    expect(estimatePayeIncomeTax({ ...base, taxCode: "CBR" }).estimatedTaxThisPeriod)
      .toBe(poundsToPence(600));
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

  it("matches HMRC PAYE free-pay values for all supported regular pay frequencies", () => {
    const cases = [
      { frequency: "weekly" as const, gross: 1_000, allowance: 241.92, tax: 158.2 },
      { frequency: "fortnightly" as const, gross: 2_000, allowance: 483.84, tax: 316.4 },
      { frequency: "four-weekly" as const, gross: 4_000, allowance: 967.68, tax: 632.8 },
      { frequency: "monthly" as const, gross: 3_000, allowance: 1_048.26, tax: 390.2 }
    ];
    for (const item of cases) {
      const result = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(item.gross),
        frequency: item.frequency,
        periodNumber: 1,
        jurisdiction: "england",
        taxCode: "1257L",
        basis: "non-cumulative"
      });
      expect(result.periodAllowance).toBe(poundsToPence(item.allowance));
      expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(item.tax));
    }
  });

  it("matches the published 2026/27 third-party £30,000 annual PAYE examples across all four pay frequencies", () => {
    const scenarios = [
      { frequency: "weekly" as const, gross: 576.92, period: 1, expectedTax: 67.00 },
      { frequency: "fortnightly" as const, gross: 1_153.85, period: 1, expectedTax: 134.00 },
      { frequency: "four-weekly" as const, gross: 2_307.69, period: 1, expectedTax: 268.00 },
      { frequency: "monthly" as const, gross: 2_500.00, period: 1, expectedTax: 290.20 }
    ];
    for (const item of scenarios) {
      const result = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(item.gross), frequency: item.frequency,
        periodNumber: item.period, jurisdiction: "england", taxCode: "1257L", basis: "non-cumulative"
      });
      expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(item.expectedTax));
    }
  });

  it("matches the published 2026/27 third-party monthly PAYE worked example", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(18_000),
      taxPaidToDate: poundsToPence(1_951.6),
      frequency: "monthly",
      periodNumber: 6,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.periodAllowance).toBe(poundsToPence(6_289.56));
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(2_342));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.4));
  });

  it("calculates cumulative monthly PAYE through the third period", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(9_000),
      taxPaidToDate: poundsToPence(780.6),
      frequency: "monthly",
      periodNumber: 3,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(1_171));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(390.4));
  });

  it("calculates cumulative weekly PAYE when earnings cross into the higher-rate band", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(1_000),
      grossPayToDate: poundsToPence(13_000),
      taxPaidToDate: poundsToPence(1_898.4),
      frequency: "weekly",
      periodNumber: 13,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(2_057));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(158.6));
  });

  it("calculates cumulative Scottish PAYE through month six", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(18_000),
      taxPaidToDate: poundsToPence(1_962),
      frequency: "monthly",
      periodNumber: 6,
      jurisdiction: "scotland",
      taxCode: "S1257L",
      basis: "cumulative"
    });
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(2_354.48));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(392.48));
  });


  it("calculates cumulative fortnightly PAYE using the second payday's week-4 tax position", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(6_000),
      taxPaidToDate: poundsToPence(716.4),
      frequency: "fortnightly",
      periodNumber: 2,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.periodAllowance).toBe(poundsToPence(967.68));
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(1_432.8));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(716.4));
  });

  it("calculates cumulative four-weekly PAYE using the second payday's week-8 tax position", () => {
    const result = estimatePayeIncomeTax({
      currentPeriodGrossPay: poundsToPence(3_000),
      grossPayToDate: poundsToPence(6_000),
      taxPaidToDate: poundsToPence(406.4),
      frequency: "four-weekly",
      periodNumber: 2,
      jurisdiction: "england",
      taxCode: "1257L",
      basis: "cumulative"
    });
    expect(result.periodAllowance).toBe(poundsToPence(1_935.36));
    expect(result.cumulativeTaxLiability).toBe(poundsToPence(812.8));
    expect(result.estimatedTaxThisPeriod).toBe(poundsToPence(406.4));
  });

});
