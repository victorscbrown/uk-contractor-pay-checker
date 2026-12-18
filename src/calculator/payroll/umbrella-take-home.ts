import type { AssignmentCostInput, AssignmentReconciliation } from "../assignment/types";
import { reconcileAssignment } from "../assignment/reconcile";
import { assertPence, type Pence } from "../money";
import type { TaxJurisdiction } from "../tax/income-tax";
import { estimatePayeIncomeTax, type PayeBasis, type PayFrequency, type PayePeriodResult } from "./paye-income-tax";
import { estimatePeriodEmployeeNi, type PeriodEmployeeNiResult } from "./period-employee-ni";
import { estimateEmployeePension, type EmployeePensionResult, type PensionTaxReliefMethod } from "./employee-pension";
import { estimateStudentLoanDeductions, type StudentLoanResult, type StudentLoanPlan } from "./student-loans";
import { reconcileUmbrellaPayWithHoliday, type UmbrellaHolidayIntegrationInput, type UmbrellaHolidayIntegrationResult } from "./umbrella-holiday-integration";

export interface UmbrellaTakeHomePayrollInput {
  frequency: PayFrequency;
  periodNumber: number;
  jurisdiction: TaxJurisdiction;
  taxCode: string;
  payeBasis: PayeBasis;
  /** Required for cumulative PAYE: total gross employment pay in this tax year, including this period. */
  grossPayToDate?: Pence;
  /** PAYE already deducted earlier in this tax year. */
  taxPaidToDate?: Pence;
  /** Cumulative gross employee pension contributions to date; required for cumulative net-pay pension calculations. */
  pensionGrossContributionToDate?: Pence;
  studentLoanPlan?: StudentLoanPlan;
  postgraduateLoan?: boolean;
  pension?: {
    employeeRatePercent?: number;
    /** Employer rate is represented in assignment.employerPensionRate and is not deducted from employee pay. */
    taxReliefMethod?: PensionTaxReliefMethod;
  };
}

export interface UmbrellaTakeHomeInput {
  assignment: AssignmentCostInput;
  payroll: UmbrellaTakeHomePayrollInput;
  /** Supply this when the assignment gross includes paid or rolled-up holiday pay. */
  holiday?: Omit<UmbrellaHolidayIntegrationInput, "assignment">;
}

export interface UmbrellaTakeHomeResult {
  assignment: AssignmentReconciliation;
  holiday: UmbrellaHolidayIntegrationResult | null;
  grossEmploymentPay: Pence;
  taxableGrossForPaye: Pence;
  niableEarnings: Pence;
  paye: PayePeriodResult;
  employeeNi: PeriodEmployeeNiResult;
  pension: EmployeePensionResult | null;
  studentLoans: StudentLoanResult;
  employeePensionPayrollDeduction: Pence;
  totalEmployeeDeductions: Pence;
  netTakeHomePay: Pence;
  employerCosts: {
    employerNationalInsurance: Pence;
    apprenticeshipLevy: Pence;
    employerPension: Pence;
    umbrellaMargin: Pence;
  };
  warnings: string[];
}

/**
 * Composes the existing assignment, PAYE, employee NI, pension, student-loan
 * and holiday modules into an indicative umbrella take-home estimate.
 *
 * The assignment reconciliation is authoritative for gross employment pay.
 * Employer costs are not treated as employee deductions. NI and student loans
 * use gross NI-able earnings; net-pay pension contributions reduce PAYE
 * taxable pay, while relief-at-source contributions are deducted after tax.
 */
export function calculateUmbrellaTakeHome(input: UmbrellaTakeHomeInput): UmbrellaTakeHomeResult {
  const { assignment: assignmentInput, payroll } = input;
  let assignment: AssignmentReconciliation;
  let holiday: UmbrellaHolidayIntegrationResult | null = null;

  if (input.holiday) {
    holiday = reconcileUmbrellaPayWithHoliday({ ...input.holiday, assignment: assignmentInput });
    assignment = holiday.assignment;
  } else {
    assignment = reconcileAssignment(assignmentInput);
  }

  const gross = assignment.grossEmploymentPay;
  assertPence(gross);
  if (gross < 0) throw new RangeError("Gross employment pay cannot be negative");

  let pension: EmployeePensionResult | null = null;
  let pensionDeduction = 0;
  let taxableGrossForPaye = gross;

  if (payroll.pension) {
    pension = estimateEmployeePension({
      pensionablePay: gross,
      frequency: payroll.frequency,
      employeeRatePercent: payroll.pension.employeeRatePercent,
      // Employer pension cost is already reconciled in the assignment stage.
      // Setting this to zero prevents a second employer contribution being invented.
      employerRatePercent: 0,
      taxReliefMethod: payroll.pension.taxReliefMethod
    });
    pensionDeduction = pension.employeePayrollDeduction;

    if (pension.taxReliefMethod === "net-pay") {
      taxableGrossForPaye = gross - pension.grossEmployeeContribution;
      if (taxableGrossForPaye < 0) throw new RangeError("Net-pay pension contribution exceeds gross employment pay");
    }
  }

  let grossPayToDate = payroll.grossPayToDate;
  if (payroll.payeBasis === "cumulative" && grossPayToDate === undefined) {
    throw new RangeError("Cumulative PAYE requires grossPayToDate");
  }
  if (grossPayToDate !== undefined) {
    assertPence(grossPayToDate);
    if (grossPayToDate < gross) throw new RangeError("Gross pay to date cannot be less than current-period gross pay");
  }

  let taxableGrossPayToDate = grossPayToDate;
  if (payroll.payeBasis === "cumulative" && pension?.taxReliefMethod === "net-pay") {
    if (payroll.pensionGrossContributionToDate === undefined) {
      throw new RangeError("Cumulative net-pay pension calculations require pensionGrossContributionToDate");
    }
    assertPence(payroll.pensionGrossContributionToDate);
    if (payroll.pensionGrossContributionToDate < pension.grossEmployeeContribution) {
      throw new RangeError("Pension contributions to date cannot be less than the current-period contribution");
    }
    if (grossPayToDate === undefined || payroll.pensionGrossContributionToDate > grossPayToDate) {
      throw new RangeError("Cumulative pension contributions cannot exceed gross pay to date");
    }
    taxableGrossPayToDate = grossPayToDate - payroll.pensionGrossContributionToDate;
  } else if (payroll.payeBasis === "cumulative" && grossPayToDate !== undefined) {
    taxableGrossPayToDate = grossPayToDate;
  }

  const paye = estimatePayeIncomeTax({
    currentPeriodGrossPay: taxableGrossForPaye,
    ...(taxableGrossPayToDate !== undefined ? { grossPayToDate: taxableGrossPayToDate } : {}),
    ...(payroll.taxPaidToDate !== undefined ? { taxPaidToDate: payroll.taxPaidToDate } : {}),
    frequency: payroll.frequency,
    periodNumber: payroll.periodNumber,
    jurisdiction: payroll.jurisdiction,
    taxCode: payroll.taxCode,
    basis: payroll.payeBasis
  });

  const employeeNi = estimatePeriodEmployeeNi({ grossPay: gross, frequency: payroll.frequency, category: "A" });
  const studentLoans = estimateStudentLoanDeductions({
    niableEarnings: gross,
    frequency: payroll.frequency,
    studentLoanPlan: payroll.studentLoanPlan,
    postgraduateLoan: payroll.postgraduateLoan
  });

  const totalEmployeeDeductions = paye.estimatedTaxThisPeriod +
    employeeNi.employeeNi + pensionDeduction + studentLoans.totalDeduction;
  const netTakeHomePay = gross - totalEmployeeDeductions;

  const warnings = [
    ...paye.warnings,
    ...employeeNi.warnings,
    ...(payroll.studentLoanPlan || payroll.postgraduateLoan ? studentLoans.warnings : []),
    ...(pension?.warnings ?? []),
    "Indicative umbrella PAYE estimate, not a payroll-provider payslip simulation. Actual results depend on payroll frequency, tax-code notices, NI category, pension scheme rules and umbrella-specific deductions.",
    "Only standard NI category A is supported. Salary sacrifice, attachment orders, expenses, statutory payments, irregular payroll periods and other special cases are not modelled.",
    "Employer National Insurance, Apprenticeship Levy, employer pension cost and umbrella margin reduce assignment funds before gross pay; they are not deducted again from employee gross pay.",
    "The pension estimator uses statutory qualifying earnings as an illustration. Actual scheme pensionable pay, enrolment eligibility and employer contribution rules may differ."
  ];

  return {
    assignment,
    holiday,
    grossEmploymentPay: gross,
    taxableGrossForPaye,
    niableEarnings: gross,
    paye,
    employeeNi,
    pension,
    studentLoans,
    employeePensionPayrollDeduction: pensionDeduction,
    totalEmployeeDeductions,
    netTakeHomePay,
    employerCosts: {
      employerNationalInsurance: assignment.employerNationalInsurance,
      apprenticeshipLevy: assignment.apprenticeshipLevy,
      employerPension: assignment.employerPensionCost,
      umbrellaMargin: assignment.umbrellaMargin
    },
    warnings
  };
}
