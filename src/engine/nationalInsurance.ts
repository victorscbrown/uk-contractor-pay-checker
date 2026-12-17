import { slice, type Pence } from './money';
import type { NiThresholds, RateSet } from './rates';

export type NiCategory = 'A' | 'C';

const BP = 10_000;

/** Rounds a value expressed in pence x basis points to the nearest penny, halves down. */
function roundBpHalfDown(numerator: number): Pence {
  const whole = Math.floor(numerator / BP);
  const remainder = numerator - whole * BP;
  return remainder > BP / 2 ? whole + 1 : whole;
}

/**
 * Employee (primary) Class 1 NI for one pay period, exact-percentage method.
 * Category A: main rate between PT and UEL, upper rate above UEL.
 * Category C (over State Pension age): no employee NI.
 */
export function employeeNi(
  niablePay: Pence,
  thresholds: NiThresholds,
  rates: RateSet,
  category: NiCategory = 'A',
): Pence {
  if (category === 'C') return 0;
  const ni = rates.nationalInsurance;
  const main = slice(niablePay, thresholds.pt, thresholds.uel);
  const upper = slice(niablePay, thresholds.uel, null);
  return roundBpHalfDown(main * ni.employeeMainRateBp + upper * ni.employeeUpperRateBp);
}

/** Employer (secondary) Class 1 NI for one pay period: rate on earnings above the secondary threshold. */
export function employerNi(niablePay: Pence, thresholds: NiThresholds, rates: RateSet): Pence {
  const above = slice(niablePay, thresholds.st, null);
  return roundBpHalfDown(above * rates.nationalInsurance.employerRateBp);
}
