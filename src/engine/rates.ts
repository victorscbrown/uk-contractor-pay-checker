import rates202627 from '../data/rates/2026-27.json';
import type { BasisPoints, Pence } from './money';

export type TaxYear = '2026-27';
export type Region = 'rUK' | 'scotland';
export type PeriodType = 'weekly' | 'monthly';

export interface TaxBand {
  name: string;
  /** Upper limit of taxable income in this band (above the allowance), or null for no limit. */
  upTo: Pence | null;
  rateBp: BasisPoints;
}

export interface RegionTax {
  bands: TaxBand[];
  flatRateCodes: Record<string, BasisPoints>;
}

export interface NiThresholds {
  lel: Pence;
  pt: Pence;
  st: Pence;
  uel: Pence;
}

export interface RateSet {
  taxYear: TaxYear;
  effectiveFrom: string;
  effectiveTo: string;
  personalAllowance: {
    standardCode: string;
    annual: Pence;
    taperThreshold: Pence;
    taperRateBp: BasisPoints;
  };
  incomeTax: {
    rUK: RegionTax;
    scotland: RegionTax;
    kCodeOverridingLimitBp: BasisPoints;
  };
  nationalInsurance: {
    weekly: NiThresholds;
    monthly: NiThresholds;
    employeeMainRateBp: BasisPoints;
    employeeUpperRateBp: BasisPoints;
    employerRateBp: BasisPoints;
  };
  apprenticeshipLevyBp: BasisPoints;
  holidayPayBp: BasisPoints;
  pension: {
    qualifyingEarnings: Record<PeriodType, { lower: Pence; upper: Pence }>;
    minimumEmployeeBp: BasisPoints;
    minimumEmployerBp: BasisPoints;
    reliefAtSourceBasicRateBp: BasisPoints;
  };
  studentLoans: {
    rateBp: BasisPoints;
    plans: Record<StudentLoanPlan, Record<PeriodType, Pence>>;
    postgraduate: { rateBp: BasisPoints } & Record<PeriodType, Pence>;
  };
  nationalLivingWage: {
    age21AndOverPerHour: Pence;
  };
}

export type StudentLoanPlan = 'plan1' | 'plan2' | 'plan4' | 'plan5';

const RATE_SETS: Record<TaxYear, RateSet> = {
  '2026-27': rates202627 as RateSet,
};

export const DEFAULT_TAX_YEAR: TaxYear = '2026-27';

export function getRates(taxYear: TaxYear = DEFAULT_TAX_YEAR): RateSet {
  const set = RATE_SETS[taxYear];
  if (!set) throw new Error(`No rates available for tax year ${taxYear}`);
  return set;
}

export function availableTaxYears(): TaxYear[] {
  return Object.keys(RATE_SETS) as TaxYear[];
}
