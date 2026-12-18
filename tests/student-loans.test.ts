import { describe, expect, it } from "vitest";
import { estimateStudentLoanDeductions } from "../src/calculator/payroll/student-loans";
import { poundsToPence } from "../src/calculator/money";

describe("2026/27 student and postgraduate loan deductions", () => {
  it("uses the Plan 1 monthly threshold and rounds down to whole pounds", () => {
    const result = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(2_750),
      frequency: "monthly",
      studentLoanPlan: "plan-1"
    });
    expect(result.studentLoan?.threshold).toBe(poundsToPence(2_241.66));
    expect(result.studentLoan?.deduction).toBe(poundsToPence(45));
  });

  it("uses the correct thresholds for all student loan plans", () => {
    const expected = [
      ["plan-1", 2_241.66],
      ["plan-2", 2_448.75],
      ["plan-4", 2_816.25],
      ["plan-5", 2_083.33]
    ] as const;
    for (const [plan, threshold] of expected) {
      const result = estimateStudentLoanDeductions({
        niableEarnings: poundsToPence(2_000),
        frequency: "monthly",
        studentLoanPlan: plan
      });
      expect(result.studentLoan?.threshold).toBe(poundsToPence(threshold));
    }
  });

  it("calculates postgraduate loans at 6% with whole-pound rounding", () => {
    const result = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(1_998),
      frequency: "monthly",
      postgraduateLoan: true
    });
    expect(result.postgraduateLoan?.threshold).toBe(poundsToPence(1_750));
    expect(result.postgraduateLoan?.deduction).toBe(poundsToPence(14));
  });

  it("supports simultaneous student and postgraduate deductions", () => {
    const result = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(3_000),
      frequency: "monthly",
      studentLoanPlan: "plan-2",
      postgraduateLoan: true
    });
    expect(result.studentLoan?.deduction).toBe(poundsToPence(49));
    expect(result.postgraduateLoan?.deduction).toBe(poundsToPence(75));
    expect(result.totalDeduction).toBe(poundsToPence(124));
  });

  it("uses weekly thresholds multiplied for fortnightly and four-weekly periods", () => {
    const weekly = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(600),
      frequency: "weekly",
      studentLoanPlan: "plan-1"
    });
    const fortnightly = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(1_200),
      frequency: "fortnightly",
      studentLoanPlan: "plan-1"
    });
    const fourWeekly = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(2_400),
      frequency: "four-weekly",
      studentLoanPlan: "plan-1"
    });
    expect(weekly.studentLoan?.threshold).toBe(poundsToPence(517.30));
    expect(fortnightly.studentLoan?.threshold).toBe(poundsToPence(1_034.60));
    expect(fourWeekly.studentLoan?.threshold).toBe(poundsToPence(2_069.20));
    expect(weekly.studentLoan?.deduction).toBe(poundsToPence(7));
    expect(fortnightly.studentLoan?.deduction).toBe(poundsToPence(14));
    expect(fourWeekly.studentLoan?.deduction).toBe(poundsToPence(28));
  });

  it("rounds weekly loan deductions before multiplying a multi-week pay period", () => {
    const fortnightly = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(1_152),
      frequency: "fortnightly",
      studentLoanPlan: "plan-2"
    });
    const fourWeekly = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(2_304),
      frequency: "four-weekly",
      studentLoanPlan: "plan-2"
    });
    // £576 average weekly pay is only £10.91 above the Plan 2 weekly threshold.
    // 9% is less than £1, so the weekly deduction rounds to £0 before multiplying.
    expect(fortnightly.studentLoan?.deduction).toBe(0);
    expect(fourWeekly.studentLoan?.deduction).toBe(0);
    expect(fortnightly.studentLoan?.calculationBasis).toBe("weekly-multiplied");
    expect(fourWeekly.studentLoan?.periodMultiplier).toBe(4);
  });

  it("checks 2026/27 deductions for Plans 2, 4 and 5 against published thresholds", () => {
    const monthlyCases = [
      { plan: "plan-2" as const, earnings: 3_000, threshold: 2_448.75, expected: 49 },
      { plan: "plan-4" as const, earnings: 3_000, threshold: 2_816.25, expected: 16 },
      { plan: "plan-5" as const, earnings: 2_200, threshold: 2_083.33, expected: 10 }
    ];

    for (const scenario of monthlyCases) {
      const result = estimateStudentLoanDeductions({
        niableEarnings: poundsToPence(scenario.earnings),
        frequency: "monthly",
        studentLoanPlan: scenario.plan
      });
      expect(result.studentLoan?.threshold).toBe(poundsToPence(scenario.threshold));
      expect(result.studentLoan?.deduction).toBe(poundsToPence(scenario.expected));
    }
  });

  it("checks weekly whole-pound rounding for Plans 2, 4 and 5", () => {
    const weeklyCases = [
      { plan: "plan-2" as const, earnings: 700, threshold: 565.09, expected: 12 },
      { plan: "plan-4" as const, earnings: 800, threshold: 649.90, expected: 13 },
      { plan: "plan-5" as const, earnings: 600, threshold: 480.76, expected: 10 }
    ];

    for (const scenario of weeklyCases) {
      const result = estimateStudentLoanDeductions({
        niableEarnings: poundsToPence(scenario.earnings),
        frequency: "weekly",
        studentLoanPlan: scenario.plan
      });
      expect(result.studentLoan?.threshold).toBe(poundsToPence(scenario.threshold));
      expect(result.studentLoan?.deduction).toBe(poundsToPence(scenario.expected));
    }
  });

  it("returns zero below threshold and rejects invalid earnings", () => {
    expect(estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(2_000),
      frequency: "monthly",
      studentLoanPlan: "plan-1"
    }).totalDeduction).toBe(0);
    expect(() => estimateStudentLoanDeductions({
      niableEarnings: -1,
      frequency: "weekly",
      studentLoanPlan: "plan-1"
    })).toThrow(/NI-able earnings/);
    expect(() => estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(3_000), frequency: "monthly", studentLoanPlan: "plan-3" as never
    })).toThrow(/Unsupported student loan plan/);
  });

  it("matches HMRC's published weekly Plan 1 worked example", () => {
    const result = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(565),
      frequency: "weekly",
      studentLoanPlan: "plan-1"
    });
    // (£565 - £517.30) × 9% = £4.293; HMRC rounds down to £4.
    expect(result.studentLoan?.threshold).toBe(poundsToPence(517.30));
    expect(result.studentLoan?.deduction).toBe(poundsToPence(4));
  });

  it("matches HMRC's published monthly postgraduate-loan worked example", () => {
    const result = estimateStudentLoanDeductions({
      niableEarnings: poundsToPence(2_083),
      frequency: "monthly",
      postgraduateLoan: true
    });
    // (£2,083 - £1,750) × 6% = £19.98; HMRC rounds down to £19.
    expect(result.postgraduateLoan?.threshold).toBe(poundsToPence(1_750));
    expect(result.postgraduateLoan?.deduction).toBe(poundsToPence(19));
  });
});
