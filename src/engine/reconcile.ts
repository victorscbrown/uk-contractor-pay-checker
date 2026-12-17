import { employerNi } from './nationalInsurance';
import { percentHalfUp, type Pence } from './money';
import { contribution, pensionableEarnings, type PensionSettings } from './pension';
import type { PeriodType, RateSet } from './rates';

export interface Reconciliation {
  contractualGross: Pence;
  salarySacrifice: Pence;
  grossPay: Pence;
  employerNi: Pence;
  apprenticeshipLevy: Pence;
  employerPension: Pence;
  /** Employer-side cost of this gross pay, including any sacrificed amount paid to the pension. */
  cost: Pence;
  unallocated: Pence;
}

interface ReconcileOptions {
  period: PeriodType;
  rates: RateSet;
  pension: PensionSettings;
  apprenticeshipLevy: boolean;
}

function costOf(contractualGross: Pence, o: ReconcileOptions): Omit<Reconciliation, 'unallocated'> {
  const base = pensionableEarnings(contractualGross, o.pension.basis, o.period, o.rates);
  const salarySacrifice = o.pension.method === 'salarySacrifice' ? contribution(base, o.pension.employeeBp) : 0;
  const grossPay = contractualGross - salarySacrifice;
  const niThresholds = o.rates.nationalInsurance[o.period];
  const erNi = employerNi(grossPay, niThresholds, o.rates);
  const levy = o.apprenticeshipLevy ? percentHalfUp(grossPay, o.rates.apprenticeshipLevyBp) : 0;
  const erPension = contribution(base, o.pension.employerBp);
  const cost =
    grossPay + salarySacrifice + erNi + levy + (o.pension.employerFundedFromAssignment ? erPension : 0);
  return {
    contractualGross,
    salarySacrifice,
    grossPay,
    employerNi: erNi,
    apprenticeshipLevy: levy,
    employerPension: erPension,
    cost,
  };
}

/**
 * Solves for the highest contractual gross pay whose total employment cost fits
 * inside the funds available (assignment income less the umbrella margin).
 * Employer NI, the levy and employer pension are charged on gross pay itself,
 * so gross must be solved for rather than subtracted. Cost rises with gross,
 * so a binary search over whole pence finds the exact answer.
 */
export function reconcileAssignment(available: Pence, options: ReconcileOptions): Reconciliation {
  if (available <= 0) {
    const zero = costOf(0, options);
    return { ...zero, unallocated: 0 };
  }
  let low = 0;
  let high = available;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (costOf(mid, options).cost <= available) low = mid;
    else high = mid - 1;
  }
  const result = costOf(low, options);
  return { ...result, unallocated: available - result.cost };
}
