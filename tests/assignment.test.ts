import { describe, expect, it } from "vitest";
import { reconcileAssignment } from "../src/calculator/assignment/reconcile";
import { poundsToPence } from "../src/calculator/money";

describe("assignment reconciliation", () => {
  it("reconciles a weekly assignment using employer NI above the weekly threshold", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(1_000),
      umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96),
      employerNiRate: 15
    });
    expect(result.grossEmploymentPay).toBe(835_65);
    expect(result.employerNationalInsurance).toBe(125_35);
    expect(result.unallocatedBalance).toBe(0);
  });

  it("includes only explicitly supplied levy and employer pension costs", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(1_000),
      umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96),
      employerNiRate: 15,
      apprenticeshipLevyRate: 0.5,
      employerPensionRate: 3
    });
    expect(result.grossEmploymentPay).toBeGreaterThan(0);
    expect(result.apprenticeshipLevy).toBeGreaterThan(0);
    expect(result.employerPensionCost).toBeGreaterThan(0);
    expect(result.unallocatedBalance).toBeGreaterThanOrEqual(0);
  });

  it("does not create negative gross pay when margin exceeds assignment income", () => {
    const result = reconcileAssignment({
      assignmentIncome: poundsToPence(10),
      umbrellaMargin: poundsToPence(20),
      employerNiThreshold: poundsToPence(96),
      employerNiRate: 15
    });
    expect(result.grossEmploymentPay).toBe(0);
  });
});
