import { describe, expect, it } from "vitest";
import { reconcileAssignment } from "../src/calculator/assignment/reconcile";
import { estimateAnnualIncomeTax } from "../src/calculator/tax/income-tax";
import { estimateAnnualEmployeeNi } from "../src/calculator/national-insurance";
import { poundsToPence } from "../src/calculator/money";

/**
 * External annualised umbrella benchmark published by Pay Maths:
 * £500/day × 5 days × 46 weeks, £25 weekly margin, England 2026/27,
 * no levy, no employer/employee pension, no student loan, standard tax code.
 *
 * This deliberately validates annual arithmetic only. It is not an HMRC
 * payroll-tool comparison or a pay-period payslip simulation.
 */
describe("external 2026/27 umbrella benchmark — annualised arithmetic", () => {
  const assignmentIncome = poundsToPence(115_000);
  const margin = poundsToPence(1_150);
  const gross = poundsToPence(99_652.17);

  it("reconciles assignment income to gross pay and employer NI", () => {
    const result = reconcileAssignment({
      assignmentIncome,
      umbrellaMargin: margin,
      employerNiThreshold: poundsToPence(5_000),
      employerNiRate: 15
    });

    expect(result.grossEmploymentPay).toBe(gross);
    expect(result.employerNationalInsurance).toBe(poundsToPence(14_197.83));
    expect(result.unallocatedBalance).toBe(0);
  });

  it("matches the published annual Income Tax and employee NI arithmetic", () => {
    expect(estimateAnnualIncomeTax(gross, "england")).toBe(poundsToPence(27_292.87));
    expect(estimateAnnualEmployeeNi(gross)).toBe(poundsToPence(4_003.64));
    expect(gross - estimateAnnualIncomeTax(gross, "england") - estimateAnnualEmployeeNi(gross))
      .toBe(poundsToPence(68_355.66));
  });
});
