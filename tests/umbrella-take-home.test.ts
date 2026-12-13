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
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(390.20));
    expect(result.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(result.studentLoans.totalDeduction).toBe(poundsToPence(49));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_404.64));
    expect(result.employerCosts.umbrellaMargin).toBe(poundsToPence(100));
  });

  it("does not show student-loan warnings when no loan deduction is selected", () => {
    const result = calculateUmbrellaTakeHome({ ...base });
    expect(result.studentLoans.totalDeduction).toBe(0);
    expect(result.warnings.some(warning => warning.includes("student-loan plan"))).toBe(false);
    expect(result.warnings.some(warning => warning.includes("protected-earnings restrictions"))).toBe(false);
  });

  it("shows student-loan assumptions when a loan deduction is selected", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, studentLoanPlan: "plan-2" as const }
    });
    expect(result.warnings.some(warning => warning.includes("student-loan plan"))).toBe(true);
    expect(result.warnings.some(warning => warning.includes("protected-earnings restrictions"))).toBe(true);
  });

  it("deducts relief-at-source pension from take-home after tax", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, pension: { employeeRatePercent: 5, taxReliefMethod: "relief-at-source" } }
    });
    expect(result.pension?.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(99.20));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(3_000));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_354.44));
  });

  it("reduces PAYE taxable pay for a net-pay pension contribution", () => {
    const result = calculateUmbrellaTakeHome({
      ...base,
      payroll: { ...base.payroll, pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" } }
    });
    expect(result.pension?.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(124));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.40));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_354.44));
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
        taxPaidToDate: poundsToPence(365.40),
        pensionGrossContributionToDate: poundsToPence(248),
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" as const }
      }
    });
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.cumulativeTaxLiability).toBe(poundsToPence(731));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.60));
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
    // Independent monthly PAYE check: £1,120.70 - £1,048.26 free pay
    // = £72.44, taxable pay rounded down to £72; 20% = £14.40.
    // Employee NI: (£1,120.70 - £1,048.00) × 8% = £5.816, rounded to £5.82.
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(14.40));
    expect(result.employeeNi.employeeNi).toBe(poundsToPence(5.82));
    expect(result.totalEmployeeDeductions).toBe(poundsToPence(20.22));
    expect(result.netTakeHomePay).toBe(poundsToPence(1_100.48));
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

  it("reconciles the published £30,000 annual-pay comparison end to end across all four pay frequencies", () => {
    const scenarios = [
      { frequency: "weekly" as const, gross: 576.92, period: 1, tax: 67.00, ni: 26.79, net: 483.13 },
      { frequency: "fortnightly" as const, gross: 1_153.85, period: 1, tax: 134.00, ni: 53.59, net: 966.26 },
      { frequency: "four-weekly" as const, gross: 2_307.69, period: 1, tax: 268.00, ni: 107.18, net: 1_932.51 },
      { frequency: "monthly" as const, gross: 2_500.00, period: 1, tax: 290.20, ni: 116.16, net: 2_093.64 }
    ];

    for (const scenario of scenarios) {
      const result = calculateUmbrellaTakeHome({
        assignment: {
          assignmentIncome: poundsToPence(scenario.gross),
          umbrellaMargin: 0,
          employerNiThreshold: 0,
          employerNiRate: 0
        },
        payroll: {
          frequency: scenario.frequency,
          periodNumber: scenario.period,
          jurisdiction: "england",
          taxCode: "1257L",
          payeBasis: "non-cumulative"
        }
      });

      expect(result.grossEmploymentPay).toBe(poundsToPence(scenario.gross));
      expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(scenario.tax));
      expect(result.employeeNi.employeeNi).toBe(poundsToPence(scenario.ni));
      expect(result.netTakeHomePay).toBe(poundsToPence(scenario.net));
    }
  });

  it("reconciles employer-side costs and all employee deductions in one combined monthly scenario", () => {
    // Independently derived assignment funding: £3,000 gross + £387.45 employer NI
    // + £15 levy allocation + £90 employer pension + £100 margin = £3,592.45.
    // Employee-side references: PAYE £390.20; NI £156.16; Plan 2 £49;
    // postgraduate loan £75; qualifying pension earnings £2,480.
    const combinedAssignment = {
      assignmentIncome: poundsToPence(3_592.45),
      umbrellaMargin: poundsToPence(100),
      employerNiThreshold: poundsToPence(417),
      employerNiRate: 15,
      apprenticeshipLevyRate: 0.5,
      employerPensionRate: 3
    };

    const reliefAtSource = calculateUmbrellaTakeHome({
      assignment: combinedAssignment,
      payroll: {
        ...base.payroll,
        studentLoanPlan: "plan-2",
        postgraduateLoan: true,
        pension: { employeeRatePercent: 5, taxReliefMethod: "relief-at-source" }
      }
    });

    expect(reliefAtSource.grossEmploymentPay).toBe(poundsToPence(3_000));
    expect(reliefAtSource.assignment.employerNationalInsurance).toBe(poundsToPence(387.45));
    expect(reliefAtSource.assignment.apprenticeshipLevy).toBe(poundsToPence(15));
    expect(reliefAtSource.assignment.employerPensionCost).toBe(poundsToPence(90));
    expect(reliefAtSource.assignment.umbrellaMargin).toBe(poundsToPence(100));
    expect(reliefAtSource.assignment.unallocatedBalance).toBe(0);
    expect(reliefAtSource.paye.estimatedTaxThisPeriod).toBe(poundsToPence(390.20));
    expect(reliefAtSource.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(reliefAtSource.pension?.qualifyingEarnings).toBe(poundsToPence(2_480));
    expect(reliefAtSource.pension?.grossEmployeeContribution).toBe(poundsToPence(124));
    expect(reliefAtSource.employeePensionPayrollDeduction).toBe(poundsToPence(99.20));
    expect(reliefAtSource.pension?.basicRateTaxRelief).toBe(poundsToPence(24.80));
    expect(reliefAtSource.studentLoans.studentLoan?.deduction).toBe(poundsToPence(49));
    expect(reliefAtSource.studentLoans.postgraduateLoan?.deduction).toBe(poundsToPence(75));
    expect(reliefAtSource.studentLoans.totalDeduction).toBe(poundsToPence(124));
    expect(reliefAtSource.totalEmployeeDeductions).toBe(poundsToPence(769.56));
    expect(reliefAtSource.netTakeHomePay).toBe(poundsToPence(2_230.44));

    const netPay = calculateUmbrellaTakeHome({
      assignment: combinedAssignment,
      payroll: {
        ...base.payroll,
        studentLoanPlan: "plan-2",
        postgraduateLoan: true,
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" }
      }
    });

    // Net-pay pension reduces PAYE taxable pay by £124; NI and loan
    // deductions remain based on gross NI-able earnings.
    expect(netPay.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(netPay.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.40));
    expect(netPay.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(netPay.employeePensionPayrollDeduction).toBe(poundsToPence(124));
    expect(netPay.studentLoans.totalDeduction).toBe(poundsToPence(124));
    expect(netPay.totalEmployeeDeductions).toBe(poundsToPence(769.56));
    expect(netPay.netTakeHomePay).toBe(poundsToPence(2_230.44));
    expect(netPay.employerCosts.employerNationalInsurance).toBe(poundsToPence(387.45));
    expect(netPay.employerCosts.apprenticeshipLevy).toBe(poundsToPence(15));
    expect(netPay.employerCosts.employerPension).toBe(poundsToPence(90));
  });

  it("reconciles cumulative period-six PAYE, net-pay pension and both loan deductions", () => {
    // Independent cumulative PAYE reference:
    // YTD gross £18,000 less six £124 pension contributions = £17,256 taxable gross.
    // Six monthly free-pay amounts of £1,048.26 = £6,289.56 allowance to date.
    // £17,256 - £6,289.56 = £10,966.44; HMRC whole-pound taxable pay = £10,966.
    // Cumulative PAYE = 20% × £10,966 = £2,193.20.
    // At period 5: (£15,000 - £620 - £5,241.30) rounded down = £9,138;
    // prior PAYE = 20% × £9,138 = £1,827.60; current period tax = £365.60.
    const result = calculateUmbrellaTakeHome({
      assignment: {
        assignmentIncome: poundsToPence(3_592.45),
        umbrellaMargin: poundsToPence(100),
        employerNiThreshold: poundsToPence(417),
        employerNiRate: 15,
        apprenticeshipLevyRate: 0.5,
        employerPensionRate: 3
      },
      payroll: {
        ...base.payroll,
        periodNumber: 6,
        payeBasis: "cumulative",
        grossPayToDate: poundsToPence(18_000),
        taxPaidToDate: poundsToPence(1_827.60),
        pensionGrossContributionToDate: poundsToPence(744),
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" },
        studentLoanPlan: "plan-2",
        postgraduateLoan: true
      }
    });

    expect(result.grossEmploymentPay).toBe(poundsToPence(3_000));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.cumulativeTaxLiability).toBe(poundsToPence(2_193.20));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(365.60));
    expect(result.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(124));
    expect(result.studentLoans.studentLoan?.deduction).toBe(poundsToPence(49));
    expect(result.studentLoans.postgraduateLoan?.deduction).toBe(poundsToPence(75));
    expect(result.studentLoans.totalDeduction).toBe(poundsToPence(124));
    expect(result.totalEmployeeDeductions).toBe(poundsToPence(769.76));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_230.24));
  });

  it("combines Scottish PAYE, net-pay pension and both student-loan deductions", () => {
    // Scottish non-cumulative monthly PAYE reference:
    // Net-pay taxable gross £2,876; less monthly free pay £1,048.26
    // gives £1,827.74, rounded down to £1,827.
    // Monthly Scottish bands: £330.58 at 19%, £1,082.42 at 20%,
    // then £414 at 21%; tax = £62.8102 + £216.484 + £86.94
    // = £366.2342, rounded down to £366.23.
    const result = calculateUmbrellaTakeHome({
      assignment: {
        assignmentIncome: poundsToPence(3_592.45),
        umbrellaMargin: poundsToPence(100),
        employerNiThreshold: poundsToPence(417),
        employerNiRate: 15,
        apprenticeshipLevyRate: 0.5,
        employerPensionRate: 3
      },
      payroll: {
        ...base.payroll,
        jurisdiction: "scotland",
        taxCode: "S1257L",
        studentLoanPlan: "plan-2",
        postgraduateLoan: true,
        pension: { employeeRatePercent: 5, taxReliefMethod: "net-pay" }
      }
    });

    expect(result.grossEmploymentPay).toBe(poundsToPence(3_000));
    expect(result.taxableGrossForPaye).toBe(poundsToPence(2_876));
    expect(result.paye.estimatedTaxThisPeriod).toBe(poundsToPence(366.23));
    expect(result.employeeNi.employeeNi).toBe(poundsToPence(156.16));
    expect(result.employeePensionPayrollDeduction).toBe(poundsToPence(124));
    expect(result.studentLoans.studentLoan?.deduction).toBe(poundsToPence(49));
    expect(result.studentLoans.postgraduateLoan?.deduction).toBe(poundsToPence(75));
    expect(result.studentLoans.totalDeduction).toBe(poundsToPence(124));
    expect(result.totalEmployeeDeductions).toBe(poundsToPence(770.39));
    expect(result.netTakeHomePay).toBe(poundsToPence(2_229.61));
  });

  it("rejects missing cumulative gross pay", () => {
    expect(() => calculateUmbrellaTakeHome({
      ...base, payroll: { ...base.payroll, payeBasis: "cumulative" as const }
    })).toThrow(/grossPayToDate/);
  });
});
