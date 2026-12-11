import { type Pence } from "../money";

export type LoanPayFrequency = "weekly" | "fortnightly" | "four-weekly" | "monthly";
export type StudentLoanPlan = "plan-1" | "plan-2" | "plan-4" | "plan-5";

export interface StudentLoanInput {
  /** Earnings subject to Class 1 National Insurance for this pay period, in pence. */
  niableEarnings: Pence;
  frequency: LoanPayFrequency;
  /** Payroll operates one student loan plan at a time, even if the employee has several loans. */
  studentLoanPlan?: StudentLoanPlan;
  postgraduateLoan?: boolean;
}

export interface LoanDeduction {
  threshold: Pence;
  excessEarnings: Pence;
  ratePercent: 9 | 6;
  deduction: Pence;
}

export interface StudentLoanResult {
  niableEarnings: Pence;
  frequency: LoanPayFrequency;
  studentLoanPlan?: StudentLoanPlan;
  studentLoan?: LoanDeduction;
  postgraduateLoan?: LoanDeduction;
  totalDeduction: Pence;
  warnings: string[];
}

const PERIODS: Record<LoanPayFrequency, number> = {
  weekly: 52,
  fortnightly: 26,
  "four-weekly": 13,
  monthly: 12
};

const ANNUAL_THRESHOLDS: Record<StudentLoanPlan | "postgraduate", Pence> = {
  "plan-1": 2_690_000,
  "plan-2": 2_938_500,
  "plan-4": 3_379_500,
  "plan-5": 2_500_000,
  postgraduate: 2_100_000
};

function periodThreshold(annualThreshold: Pence, periods: number): Pence {
  // HMRC specifies periodic thresholds as annual threshold / periods,
  // rounded down to the nearest penny.
  return Math.floor(annualThreshold / periods);
}

function calculateDeduction(
  earnings: Pence,
  threshold: Pence,
  ratePercent: 9 | 6
): LoanDeduction {
  const excessEarnings = Math.max(0, earnings - threshold);
  // HMRC rounds the calculated deduction down to a whole pound.
  const deduction = Math.floor((excessEarnings * ratePercent) / 10_000) * 100;
  return { threshold, excessEarnings, ratePercent, deduction };
}

/**
 * Indicative 2026/27 PAYE student loan deductions for one student-loan plan
 * and, optionally, a postgraduate loan. Uses NI-able earnings and HMRC
 * period thresholds; deductions are rounded down to whole pounds.
 */
export function estimateStudentLoanDeductions(input: StudentLoanInput): StudentLoanResult {
  const { niableEarnings, frequency, studentLoanPlan, postgraduateLoan = false } = input;
  if (!Number.isSafeInteger(niableEarnings) || niableEarnings < 0) {
    throw new RangeError("NI-able earnings must be a non-negative integer number of pence");
  }
  const periods = PERIODS[frequency];
  if (!periods) throw new RangeError("Unsupported pay frequency");

  const studentLoan = studentLoanPlan
    ? calculateDeduction(
        niableEarnings,
        periodThreshold(ANNUAL_THRESHOLDS[studentLoanPlan], periods),
        9
      )
    : undefined;
  const postgraduate = postgraduateLoan
    ? calculateDeduction(
        niableEarnings,
        periodThreshold(ANNUAL_THRESHOLDS.postgraduate, periods),
        6
      )
    : undefined;

  return {
    niableEarnings,
    frequency,
    ...(studentLoanPlan ? { studentLoanPlan, studentLoan } : {}),
    ...(postgraduate ? { postgraduateLoan: postgraduate } : {}),
    totalDeduction: (studentLoan?.deduction ?? 0) + (postgraduate?.deduction ?? 0),
    warnings: [
      "Indicative PAYE estimate; use HMRC payroll instructions for special cases, attachment orders and protected-earnings restrictions.",
      "Only one student-loan plan is calculated through payroll at a time; a postgraduate loan can be deducted alongside it."
    ]
  };
}
