import { describe, expect, it } from "vitest";
import { estimateAnnualIncomeTax } from "../src/calculator/tax/income-tax";
import { estimateAnnualEmployeeNi, estimateAnnualEmployerNi } from "../src/calculator/national-insurance";
import { poundsToPence } from "../src/calculator/money";

describe("2026/27 annualised tax estimates", () => {
  it("applies the rUK personal allowance and basic rate", () => {
    expect(estimateAnnualIncomeTax(poundsToPence(30_000), "england")).toBe(poundsToPence(3_486));
  });

  it("uses Scottish starter, basic and intermediate bands", () => {
    expect(estimateAnnualIncomeTax(poundsToPence(30_000), "scotland")).toBe(poundsToPence(3_757.23));
  });

  it("tapers the personal allowance above £100,000", () => {
    expect(estimateAnnualIncomeTax(poundsToPence(110_000), "england")).toBeGreaterThan(poundsToPence(30_000));
  });

  it("calculates category A employee NI at annual thresholds", () => {
    expect(estimateAnnualEmployeeNi(poundsToPence(50_270))).toBe(poundsToPence(3_016));
    expect(estimateAnnualEmployerNi(poundsToPence(50_000))).toBe(poundsToPence(6_750));
  });
});
