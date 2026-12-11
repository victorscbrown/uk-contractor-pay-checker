import { describe, expect, it } from "vitest";
import { calculateUmbrellaTakeHome } from "../src/calculator/payroll/umbrella-take-home";
import { poundsToPence } from "../src/calculator/money";

const base = {
  assignment: {
    assignmentIncome: poundsToPence(3_487.45),
    umbrellaMargin: poundsToPence(100),
    employerNiThreshold: poundsToPence(417),
    employerNiRate: 15
  },
  payroll: {
    frequency: "monthly" as const,
    periodNumber: 1,
    jurisdiction: "england" as const,
    taxCode: "1257L",
    payeBasis: "non-cumulative" as const
  }
};

describe("umbrella take-home pipeline", () => {
  it("composes assignment reconciliation, PAYE, NI and student loans", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, studentLoanPlan: "plan-2" as const }
    });
    expect(result.grossEmploymentPay).toBe(poundsToPence(3_000));
    expect(result.assignment.employerNationalInsurance).toBe(poundsToPence(387.45));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(390.50));
    expect(result.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(result.studentLoans.totalDeduction).toBe(poundsToPence(49));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_404.34));
    expect(result.employerCosts.umbrellaMargin).toBe(poundsToPence(100));
  });

  it("deducts relief-at-source pension from take-home after tax", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, pension: { employeeRatePercent: 5, taxReliefMethod: "relief-at-source" } }
    });
    expect(result.pension?.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(99.20));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(3_000));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_354.14));
  });

  it("reduces PAYE taxable pay for a net-pay pension contribution", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" } }
    });
    expect(result.pension?.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(124));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.70));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_354.14));
  });

  it("requires cumulative pension history for a net-pay arrangement", () => {
    expect(() => calculateUmbrellaTakeHome({
      ...base,
      payroll: {
        ...base.payroll, payeBasis: "cumulative" as const,
        grossPayToDate: poundsToPence(3_000),
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" as const }
      }
    })).toThrow(/pensionGrossContributionToDate/);
  });

  it("uses cumulative pension deductions in the PAYE year-to-date tax base", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: {
        ...base.payroll, payeBasis: "cumulative" as const, periodNumber: 2,
        grossPayToDate: poundsToPence(6_000),
        taxPaidToDate: poundsToPence(365.70),
        pensionGrossContributionToDate: poundsToPence(248),
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" as const }
      }
    });
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.cumulativeTaxLiability).toBe(poundsToPence(731.40));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.70));
  });

  it("integrates rolled-up holiday pay within gross before payroll deductions", () => {
    const result = calculateUmbrellaTakeHome({
      assignment: {
        assignmentIncome: poundsToPence(1_120.70),
        umbrellaMargin: 0,
        employerNiThreshold: 0,
        employerNiRate: 0
      },
      payroll: base.payroll,
      holiday: {
        holiday: {
          workerCategory: "irregular-hours",
          leaveYearStartDate: "2026-04-06",
          treatment: "rolled-up",
          hoursWorked: 40,
          workPay: poundsToPence(1_000),
          currentHourlyRate: poundsToPence(25)
        }
      }
    });
    expect(result.holiday?.holidayPayIncludedInGrossPence).toBe(poundsToPence(120.70));
    expect(result.grossEmploymentPay).toBe(poundsToPence(1_120.70));
    expect(result.paye.estimatedTaxThisPeriod).toBeGreaterThan(0);
  });

  it("does not treat employer costs as employee deductions", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      assignment: { ...base.assignment, apprenticeshipLevyRate: 0.5, employerPensionRate: 1 }
    });
    expect(result.totalEmployeeDeductions).toBe(
      result.paye.estimatedTaxThisPeriod + result.employeeNi.employeeNi +
      result.employeePensionPayrollDeduction + result.studentLoans.totalDeduction
    );
    expect(result.netTakeHomePay).toBe(result.grossEmploymentPay - result.totalEmployeeDeductions);
    expect(result.employerCosts.employerPension).toBeGreaterThan(0);
  });

  it("rejects missing cumulative gross pay", () => {
    expect(() => calculateUmbrellaTakeHome({
      ...base, payroll: { ...base.payroll, payeBasis: "cumulative" as const }
    })).toThrow(/grossPayToDate/);
  });
});
