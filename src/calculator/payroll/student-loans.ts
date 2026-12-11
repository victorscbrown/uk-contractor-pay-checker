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
  calculationBasis: "weekly-multiplied" | "monthly";
  periodMultiplier: number;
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

function calculateDeduction(
  earnings: Pence,
  annualThreshold: Pence,
  frequency: LoanPayFrequency,
  ratePercent: 9 | 6
): LoanDeduction {
  if (frequency === "monthly") {
    // HMRC monthly thresholds are annual threshold / 12, rounded down to a penny.
    const threshold = Math.floor(annualThreshold / 12);
    const excessEarnings = Math.max(0, earnings - threshold);
    const deduction = Math.floor((excessEarnings * ratePercent) / 10_000) * 100;
    return { threshold, excessEarnings, ratePercent, deduction, calculationBasis: "monthly", periodMultiplier: 1 };
  }

  // HMRC requires fortnightly and four-weekly payroll to calculate the
  // deduction on average weekly earnings, round the weekly deduction down
  // to whole pounds, then multiply by the number of weeks in the period.
  const weeks = frequency === "weekly" ? 1 : frequency === "fortnightly" ? 2 : 4;
  const weeklyThreshold = Math.floor(annualThreshold / 52);
  const threshold = weeklyThreshold * weeks;
  const excessEarnings = Math.max(0, earnings - threshold);
  const weeklyWholePounds = Math.floor((excessEarnings * ratePercent) / (weeks * 10_000));
  const deduction = weeklyWholePounds * 100 * weeks;
  return { threshold, excessEarnings, ratePercent, deduction, calculationBasis: "weekly-multiplied", periodMultiplier: weeks };
}

/**
 * Indicative 2026/27 PAYE student loan deductions for one student-loan plan
 * and, optionally, a postgraduate loan. Uses NI-able earnings and HMRC
 * monthly thresholds or HMRC's weekly-multiplied method for fortnightly and
 * four-weekly pay; deductions are rounded down to whole pounds per calculation period.
 */
export function estimateStudentLoanDeductions(input: StudentLoanInput): StudentLoanResult {
  const { niableEarnings, frequency, studentLoanPlan, postgraduateLoan = false } = input;
  if (!Number.isSafeInteger(niableEarnings) || niableEarnings < 0) {
    throw new RangeError("NI-able earnings must be a non-negative integer number of pence");
  }
  if (!PERIODS[frequency]) throw new RangeError("Unsupported pay frequency");
  if (studentLoanPlan !== undefined && !Object.prototype.hasOwnProperty.call(ANNUAL_THRESHOLDS, studentLoanPlan)) {
    throw new RangeError("Unsupported student loan plan");
  }

  const studentLoan = studentLoanPlan
    ? calculateDeduction(niableEarnings, ANNUAL_THRESHOLDS[studentLoanPlan], frequency, 9)
    : undefined;
  const postgraduate = postgraduateLoan
    ? calculateDeduction(niableEarnings, ANNUAL_THRESHOLDS.postgraduate, frequency, 6)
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
