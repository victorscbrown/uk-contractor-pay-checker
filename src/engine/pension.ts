import { percentHalfUp, slice, type BasisPoints, type Pence } from './money';
import type { PeriodType, RateSet } from './rates';

export type PensionBasis = 'qualifying' | 'total';
export type PensionMethod = 'netPay' | 'reliefAtSource' | 'salarySacrifice';

export interface PensionSettings {
  employeeBp: BasisPoints;
  employerBp: BasisPoints;
  basis: PensionBasis;
  method: PensionMethod;
  /** When true (the norm for umbrellas), the employer contribution is funded from the assignment income. */
  employerFundedFromAssignment: boolean;
}

/** Earnings the percentages apply to: qualifying earnings band, or total pay. */
export function pensionableEarnings(
  pay: Pence,
  basis: PensionBasis,
  period: PeriodType,
  rates: RateSet,
): Pence {
  if (basis === 'total') return pay;
  const band = rates.pension.qualifyingEarnings[period];
  return slice(pay, band.lower, band.upper);
}

export function contribution(earnings: Pence, rateBp: BasisPoints): Pence {
  return percentHalfUp(earnings, rateBp);
}
