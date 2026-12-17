import { describe, expect, it } from "vitest";
import { reconcileAssignment } from "../src/calculator/assignment/reconcile";
import { poundsToPence } from "../src/calculator/money";
import { qualifyingEarningsBand } from "../src/calculator/payroll/employee-pension";

describe("assignment reconciliation", () => {
  it("reconciles a weekly assignment using employer NI above the weekly threshold", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(1_000), umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15
    });
    expect(result.grossEmploymentPay).toBe(86_469);
    expect(result.employerNationalInsurance).toBe(11_530);
    expect(result.unallocatedBalance).toBe(1);
  });
  it("includes only explicitly supplied levy and employer pension costs", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(1_000), umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15,
      apprenticeshipLevyRate: 0.5, employerPensionRate: 3
    });
    expect(result.grossEmploymentPay).toBeGreaterThan(0);
    expect(result.apprenticeshipLevy).toBeGreaterThan(0);
    expect(result.employerPensionCost).toBeGreaterThan(0);
    expect(result.unallocatedBalance).toBeGreaterThanOrEqual(0);
  });
  it("charges employer pension on qualifying earnings when the band is supplied", () => {
    // £400/day x 5 = £2,000; £25 margin. Gross is above the £967 weekly upper limit, so
    // employer pension = 3% x (£967 - £120) = £25.41, the auto-enrolment minimum.
    const input = {
      assignmentIncome: poundsToPence(2_000), umbrellaMargin: poundsToPence(25),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15,
      apprenticeshipLevyRate: 0.5, employerPensionRate: 3
    };
    const qualifying = reconcileAssignment({ ...input, employerPensionQualifyingEarnings: qualifyingEarningsBand("weekly") });
    const totalPay = reconcileAssignment(input);
    expect(qualifying.employerPensionCost).toBe(2_541);
    expect(totalPay.employerPensionCost).toBeGreaterThan(qualifying.employerPensionCost);
    expect(qualifying.grossEmploymentPay).toBeGreaterThan(totalPay.grossEmploymentPay);
    expect(qualifying.umbrellaMargin + qualifying.employerNationalInsurance + qualifying.apprenticeshipLevy +
      qualifying.employerPensionCost + qualifying.grossEmploymentPay + qualifying.unallocatedBalance).toBe(input.assignmentIncome);
    expect(qualifying.unallocatedBalance).toBeGreaterThanOrEqual(0);
    expect(qualifying.unallocatedBalance).toBeLessThan(5);
  });
  it("charges no employer pension when gross pay is below the qualifying earnings lower limit", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(130), umbrellaMargin: poundsToPence(10),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15,
      employerPensionRate: 3, employerPensionQualifyingEarnings: qualifyingEarningsBand("weekly")
    });
    expect(result.grossEmploymentPay).toBeLessThanOrEqual(12_000);
    expect(result.employerPensionCost).toBe(0);
  });
  it("uses the monthly qualifying earnings band for monthly pay", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(8_666.67), umbrellaMargin: poundsToPence(108.33),
      employerNiThreshold: poundsToPence(417), employerNiRate: 15,
      employerPensionRate: 3, employerPensionQualifyingEarnings: qualifyingEarningsBand("monthly")
    });
    // 3% x (£4,189 - £520) = £110.07
    expect(result.employerPensionCost).toBe(11_007);
  });
  it("rejects an invalid qualifying earnings band", () => {
    expect(() => reconcileAssignment({
      assignmentIncome: poundsToPence(1_000), umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15,
      employerPensionRate: 3, employerPensionQualifyingEarnings: { lower: 96_700, upper: 12_000 }
    })).toThrow(/qualifying earnings band/i);
  });
  it("rejects an umbrella margin greater than the available assignment income", () => {
    expect(() => reconcileAssignment({
      assignmentIncome: poundsToPence(10), umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96), employerNiRate: 15
    })).toThrow(/margin cannot exceed assignment income/i);
  });
});
