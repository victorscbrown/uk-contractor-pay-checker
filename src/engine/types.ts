import type { Pence } from './money';
import type { NiCategory } from './nationalInsurance';
import type { PensionBasis, PensionMethod } from './pension';
import type { PeriodType, Region, StudentLoanPlan, TaxYear } from './rates';

/** What the user types. Money is in pounds and percentages are plain numbers (5 = 5%). */
export interface CalculationInput {
  taxYear?: TaxYear;
  /** The assignment rate offered, in pounds. */
  rate: number;
  rateUnit?: 'day' | 'hour';
  /** Required for hourly rates; optional for day rates (enables the National Living Wage check). */
  hoursPerDay?: number;
  daysPerWeek: number;
  /** Weeks actually worked (and billed) in the year. Default 46. */
  weeksPerYear?: number;
  payFrequency?: PeriodType;
  margin: MarginInput;
  taxCode?: string;
  region?: Region;
  niCategory?: NiCategory;
  pension?: PensionInput;
  studentLoan?: StudentLoanPlan | null;
  postgraduateLoan?: boolean;
  /** Whether the umbrella passes the 0.5% Apprenticeship Levy on. Default true. */
  apprenticeshipLevy?: boolean;
}

export type MarginInput =
  | { type: 'fixed'; amount: number; per: 'week' | 'month' }
  | { type: 'percent'; percent: number };

export interface PensionInput {
  employeePercent: number;
  employerPercent: number;
  basis?: PensionBasis;
  method?: PensionMethod;
  employerFundedFromAssignment?: boolean;
}

/** One complete set of payslip lines for a period (or a year). All values in pence. */
export interface PayLines {
  /** Assignment income paid to the umbrella (excluding VAT). */
  assignmentIncome: Pence;
  umbrellaMargin: Pence;
  employerNi: Pence;
  apprenticeshipLevy: Pence;
  /** Employer pension contribution funded from the assignment income. */
  employerPension: Pence;
  /** Pence left over when solving gross pay to the penny; retained by the umbrella. */
  unallocated: Pence;
  /** Contractual gross pay before any salary sacrifice. */
  contractualGross: Pence;
  salarySacrifice: Pence;
  /** Gross pay on the payslip: subject to tax and NI. Includes holiday pay. */
  grossPay: Pence;
  /** Rolled-up holiday pay at 12.07%, already inside grossPay. */
  holidayPayIncluded: Pence;
  incomeTax: Pence;
  employeeNi: Pence;
  /** Employee pension deducted from pay (net pay arrangement or relief at source, net of basic-rate relief). */
  employeePension: Pence;
  studentLoan: Pence;
  postgraduateLoan: Pence;
  netPay: Pence;
}

export interface CalculationWarning {
  code:
    | 'POT_NOT_POSITIVE'
    | 'BELOW_NATIONAL_LIVING_WAGE'
    | 'TAPER_APPLIED'
    | 'K_CODE_LIMIT_APPLIED'
    | 'NON_CUMULATIVE_CODE'
    | 'RELIEF_AT_SOURCE_HIGHER_RATE'
    | 'PENSION_BELOW_MINIMUM'
    | 'REGION_FROM_TAX_CODE';
  severity: 'info' | 'warning';
  message: string;
}

export interface ResolvedAssumptions {
  taxYear: TaxYear;
  rate: Pence;
  rateUnit: 'day' | 'hour';
  hoursPerDay: number | null;
  daysPerWeek: number;
  weeksPerYear: number;
  payFrequency: PeriodType;
  periodsPerYear: number;
  marginDescription: string;
  taxCode: string;
  region: Region;
  niCategory: NiCategory;
  pension: {
    employeePercent: number;
    employerPercent: number;
    basis: PensionBasis;
    method: PensionMethod;
    employerFundedFromAssignment: boolean;
  };
  studentLoan: StudentLoanPlan | null;
  postgraduateLoan: boolean;
  apprenticeshipLevy: boolean;
}

export interface TakeHomeViews {
  perWeekWorked: Pence;
  perTwoWeeksWorked: Pence;
  perMonthAverage: Pence;
  perYear: Pence;
}

export interface CalculationResult {
  assumptions: ResolvedAssumptions;
  perPeriod: PayLines;
  annual: PayLines;
  takeHome: TakeHomeViews;
  /** Net pay as a share of assignment income, in basis points (5980 = 59.80%). */
  retentionBp: number;
  effectiveDayRate: Pence;
  effectiveHourlyRate: Pence | null;
  /** Total paid into the pension in the year (employee + employer, incl. sacrifice and basic-rate relief). */
  annualPensionContributions: Pence;
  warnings: CalculationWarning[];
}
