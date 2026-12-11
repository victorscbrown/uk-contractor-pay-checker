import { describe, expect, it } from "vitest";
import { estimatePayeIncomeTax } from "../src/calculator/payroll/paye-income-tax";
import { estimatePeriodEmployeeNi } from "../src/calculator/payroll/period-employee-ni";
import { estimateStudentLoanDeductions } from "../src/calculator/payroll/student-loans";
import { estimateEmployeePension } from "../src/calculator/payroll/employee-pension";
import { poundsToPence } from "../src/calculator/money";

/**
 * Controlled 2026/27 pay-frequency regression matrix.
 *
 * These are deterministic engine fixtures, not transcribed HMRC calculator
 * outputs. They protect the period-specific thresholds and calculation paths
 * while direct HMRC/payroll-software comparison remains outstanding.
 */
const scenarios = [
  {
    frequency: "weekly" as const,
    paye: 958.31,
    ni: 98.66,
    plan2: 219,
    pensionGross: 42.35,
    employerPension: 25.41
  },
  {
    frequency: "fortnightly" as const,
    paye: 716.62,
    ni: 137.32,
    plan2: 168,
    pensionGross: 84.70,
    employerPension: 50.82
  },
  {
    frequency: "four-weekly" as const,
    paye: 406.46,
    ni: 162.64,
    plan2: 64,
    pensionGross: 126,
    employerPension: 75.60
  },
  {
    frequency: "monthly" as const,
    paye: 390.50,
    ni: 156.16,
    plan2: 49,
    pensionGross: 124,
    employerPension: 74.40
  }
];

describe("2026/27 controlled pay-frequency regression matrix", () => {
  it.each(scenarios)(
    "$frequency: reconciles £3,000 gross across PAYE, category A NI, Plan 2 and qualifying-earnings pension",
    ({ frequency, paye, ni, plan2, pensionGross, employerPension }) => {
      const periods = {
        weekly: 52,
        fortnightly: 26,
        "four-weekly": 13,
        monthly: 12
      } as const;

      const tax = estimatePayeIncomeTax({
        currentPeriodGrossPay: poundsToPence(3_000),
        frequency,
        periodNumber: 1,
        jurisdiction: "england",
        taxCode: "1257L",
        basis: "non-cumulative"
      });
      const nationalInsurance = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(3_000),
        frequency,
        category: "A"
      });
      const loans = estimateStudentLoanDeductions({
        niableEarnings: poundsToPence(3_000),
        frequency,
        studentLoanPlan: "plan-2"
      });
      const pension = estimateEmployeePension({
        pensionablePay: poundsToPence(3_000),
        frequency,
        employeeRatePercent: 5,
        employerRatePercent: 3,
        taxReliefMethod: "net-pay"
      });

      expect(periods[frequency]).toBeGreaterThan(0);
      expect(tax.estimatedTaxThisPeriod).toBe(poundsToPence(paye));
      expect(nationalInsurance.employeeNi).toBe(poundsToPence(ni));
      expect(loans.totalDeduction).toBe(poundsToPence(plan2));
      expect(pension.grossEmployeeContribution).toBe(poundsToPence(pensionGross));
      expect(pension.employerContribution).toBe(poundsToPence(employerPension));
    }
  );

  it("keeps the four statutory NI threshold sets distinct", () => {
    const expected = [
      ["weekly", 242, 967],
      ["fortnightly", 484, 1_934],
      ["four-weekly", 967, 3_867],
      ["monthly", 1_048, 4_189]
    ] as const;

    for (const [frequency, primary, upper] of expected) {
      const result = estimatePeriodEmployeeNi({
        grossPay: poundsToPence(3_000),
        frequency,
        category: "A"
      });
      expect(result.primaryThreshold).toBe(poundsToPence(primary));
      expect(result.upperEarningsLimit).toBe(poundsToPence(upper));
    }
  });
});
