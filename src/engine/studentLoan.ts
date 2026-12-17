import { floorToPound, percentDown, slice, type Pence } from './money';
import type { PeriodType, RateSet, StudentLoanPlan } from './rates';

/**
 * Student and postgraduate loan deductions for one pay period: rate on NI-able
 * earnings above the period threshold, rounded down to the whole pound.
 */
export function studentLoanDeduction(
  niablePay: Pence,
  plan: StudentLoanPlan | null,
  period: PeriodType,
  rates: RateSet,
): Pence {
  if (!plan) return 0;
  const threshold = rates.studentLoans.plans[plan][period];
  return floorToPound(percentDown(slice(niablePay, threshold, null), rates.studentLoans.rateBp));
}

export function postgraduateLoanDeduction(
  niablePay: Pence,
  hasLoan: boolean,
  period: PeriodType,
  rates: RateSet,
): Pence {
  if (!hasLoan) return 0;
  const pg = rates.studentLoans.postgraduate;
  return floorToPound(percentDown(slice(niablePay, pg[period], null), pg.rateBp));
}
