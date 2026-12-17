import type { Pence } from "../money";

export type AssignmentCostInput = {
  /** Gross assignment income available to the umbrella, excluding VAT. */
  assignmentIncome: Pence;
  /** Umbrella fee in pence for this assignment/pay period. */
  umbrellaMargin: Pence;
  /** Employer NI threshold for the same period. Weekly £96, monthly £417 for category A. */
  employerNiThreshold: Pence;
  /** Employer NI percentage above the supplied threshold. Standard category A is 15%. */
  employerNiRate: number;
  /** Optional levy allocation rate explicitly confirmed by the umbrella. Default is zero. */
  apprenticeshipLevyRate?: number;
  /**
   * Optional employer pension cost. Applied to the qualifying earnings band when
   * `employerPensionQualifyingEarnings` is supplied, otherwise to total gross pay.
   */
  employerPensionRate?: number;
  /** Qualifying earnings band for the pay period (statutory auto-enrolment basis). */
  employerPensionQualifyingEarnings?: { lower: Pence; upper: Pence };
};

export type AssignmentReconciliation = {
  assignmentIncome: Pence;
  umbrellaMargin: Pence;
  employerNationalInsurance: Pence;
  apprenticeshipLevy: Pence;
  employerPensionCost: Pence;
  grossEmploymentPay: Pence;
  unallocatedBalance: Pence;
};
