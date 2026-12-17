import { annualIncomeTax, periodIncomeTaxNonCumulative } from './incomeTax';
import { employeeNi } from './nationalInsurance';
import { multiplyRound, percentDown, percentHalfUp, poundsToPence, type Pence } from './money';
import { contribution, pensionableEarnings, type PensionSettings } from './pension';
import { DEFAULT_TAX_YEAR, getRates, type PeriodType, type RateSet } from './rates';
import { reconcileAssignment } from './reconcile';
import { postgraduateLoanDeduction, studentLoanDeduction } from './studentLoan';
import { parseTaxCode } from './taxCode';
import type {
  CalculationInput,
  CalculationResult,
  CalculationWarning,
  PayLines,
  ResolvedAssumptions,
} from './types';

export const DEFAULTS = {
  weeksPerYear: 46,
  payFrequency: 'weekly' as PeriodType,
  taxCode: '1257L',
  region: 'rUK' as const,
  niCategory: 'A' as const,
  pension: {
    employeePercent: 5,
    employerPercent: 3,
    basis: 'qualifying' as const,
    method: 'netPay' as const,
    employerFundedFromAssignment: true,
  },
  apprenticeshipLevy: true,
};

export class InputError extends Error {
  constructor(public readonly field: string, message: string) {
    super(message);
    this.name = 'InputError';
  }
}

function percentToBp(percent: number, field: string): number {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new InputError(field, 'Enter a percentage between 0 and 100.');
  }
  return Math.round(percent * 100);
}

function validate(input: CalculationInput): void {
  if (!Number.isFinite(input.rate) || input.rate <= 0) {
    throw new InputError('rate', 'Enter the rate you have been offered.');
  }
  if (!Number.isFinite(input.daysPerWeek) || input.daysPerWeek <= 0 || input.daysPerWeek > 7) {
    throw new InputError('daysPerWeek', 'Days per week must be between 0.5 and 7.');
  }
  const weeks = input.weeksPerYear ?? DEFAULTS.weeksPerYear;
  if (!Number.isFinite(weeks) || weeks < 1 || weeks > 52) {
    throw new InputError('weeksPerYear', 'Weeks worked must be between 1 and 52.');
  }
  if ((input.rateUnit ?? 'day') === 'hour' && !(input.hoursPerDay && input.hoursPerDay > 0)) {
    throw new InputError('hoursPerDay', 'Enter the hours you work each day.');
  }
  if (input.hoursPerDay !== undefined && (input.hoursPerDay <= 0 || input.hoursPerDay > 24)) {
    throw new InputError('hoursPerDay', 'Hours per day must be between 0 and 24.');
  }
  if (input.margin.type === 'fixed' && (!Number.isFinite(input.margin.amount) || input.margin.amount < 0)) {
    throw new InputError('margin', 'Enter the umbrella margin as a positive amount.');
  }
}

function marginPerPeriod(input: CalculationInput, assignment: Pence, period: PeriodType): { amount: Pence; description: string } {
  const m = input.margin;
  if (m.type === 'percent') {
    const bp = percentToBp(m.percent, 'margin');
    return { amount: percentHalfUp(assignment, bp), description: `${m.percent}% of assignment income` };
  }
  const amount = poundsToPence(m.amount);
  const description = `£${m.amount.toFixed(2)} per ${m.per}`;
  if (m.per === 'week' && period === 'weekly') return { amount, description };
  if (m.per === 'month' && period === 'monthly') return { amount, description };
  // Convert between weekly and monthly margins on a 52-week year.
  if (m.per === 'week') return { amount: multiplyRound(amount, 52 / 12), description };
  return { amount: multiplyRound(amount, 12 / 52), description };
}

function scaleLines(lines: PayLines, factor: number): PayLines {
  const out = {} as PayLines;
  for (const key of Object.keys(lines) as (keyof PayLines)[]) {
    out[key] = multiplyRound(lines[key], factor);
  }
  return out;
}

export function calculate(input: CalculationInput, ratesOverride?: RateSet): CalculationResult {
  validate(input);
  const rates = ratesOverride ?? getRates(input.taxYear ?? DEFAULT_TAX_YEAR);
  const warnings: CalculationWarning[] = [];

  const rateUnit = input.rateUnit ?? 'day';
  const hoursPerDay = input.hoursPerDay ?? null;
  const daysPerWeek = input.daysPerWeek;
  const weeksPerYear = input.weeksPerYear ?? DEFAULTS.weeksPerYear;
  const period = input.payFrequency ?? DEFAULTS.payFrequency;
  const periodsPerYear = period === 'weekly' ? weeksPerYear : 12;

  const ratePence = poundsToPence(input.rate);
  const weeklyAssignment =
    rateUnit === 'hour'
      ? multiplyRound(ratePence, (hoursPerDay ?? 0) * daysPerWeek)
      : multiplyRound(ratePence, daysPerWeek);
  const assignment = period === 'weekly' ? weeklyAssignment : multiplyRound(weeklyAssignment, weeksPerYear / 12);

  const margin = marginPerPeriod(input, assignment, period);
  const available = assignment - margin.amount;
  if (available <= 0) {
    warnings.push({
      code: 'POT_NOT_POSITIVE',
      severity: 'warning',
      message: 'The umbrella margin is as large as the assignment income, so there is no pay left to calculate.',
    });
  }

  // Tax code and region.
  const regionInput = input.region ?? DEFAULTS.region;
  const code = parseTaxCode(input.taxCode ?? DEFAULTS.taxCode, regionInput);
  if (code.regionFromPrefix && code.region !== regionInput) {
    warnings.push({
      code: 'REGION_FROM_TAX_CODE',
      severity: 'info',
      message:
        code.region === 'scotland'
          ? 'Your tax code starts with S, so Scottish income tax rates have been used.'
          : 'Your tax code starts with C, so Welsh (England-equivalent) income tax rates have been used.',
    });
  }

  // Pension settings.
  const p = { ...DEFAULTS.pension, ...(input.pension ?? {}) };
  const pension: PensionSettings = {
    employeeBp: percentToBp(p.employeePercent, 'pension.employeePercent'),
    employerBp: percentToBp(p.employerPercent, 'pension.employerPercent'),
    basis: p.basis,
    method: p.method,
    employerFundedFromAssignment: p.employerFundedFromAssignment,
  };
  if (
    (pension.employeeBp > 0 || pension.employerBp > 0) &&
    (pension.employeeBp + pension.employerBp < rates.pension.minimumEmployeeBp + rates.pension.minimumEmployerBp ||
      pension.employerBp < rates.pension.minimumEmployerBp)
  ) {
    warnings.push({
      code: 'PENSION_BELOW_MINIMUM',
      severity: 'info',
      message: 'These contributions are below the auto-enrolment minimum of 8% in total, with at least 3% from the employer.',
    });
  }

  const apprenticeshipLevy = input.apprenticeshipLevy ?? DEFAULTS.apprenticeshipLevy;
  const niCategory = input.niCategory ?? DEFAULTS.niCategory;

  // 1. Assignment reconciliation: employer-side costs come out before gross pay.
  const rec = reconcileAssignment(Math.max(available, 0), { period, rates, pension, apprenticeshipLevy });
  const grossPay = rec.grossPay;

  // 2. Employee pension.
  let employeePensionGross: Pence = 0;
  let employeePensionDeducted: Pence = 0;
  if (pension.method !== 'salarySacrifice') {
    employeePensionGross = contribution(pensionableEarnings(grossPay, pension.basis, period, rates), pension.employeeBp);
    employeePensionDeducted =
      pension.method === 'netPay'
        ? employeePensionGross
        : employeePensionGross - percentDown(employeePensionGross, rates.pension.reliefAtSourceBasicRateBp);
  }
  const taxablePay = grossPay - (pension.method === 'netPay' ? employeePensionGross : 0);

  // 3. Income tax.
  let incomeTaxPerPeriod: Pence;
  if (code.nonCumulative) {
    const res = periodIncomeTaxNonCumulative(taxablePay, code, rates, period === 'weekly' ? 52 : 12);
    incomeTaxPerPeriod = res.tax;
    if (res.kLimitApplied) {
      warnings.push({ code: 'K_CODE_LIMIT_APPLIED', severity: 'info', message: 'Tax has been capped at 50% of pay, the limit for K codes.' });
    }
    warnings.push({
      code: 'NON_CUMULATIVE_CODE',
      severity: 'info',
      message: 'This is an emergency (non-cumulative) code. You may pay too much tax until HMRC sends your employer a new code.',
    });
  } else {
    const annualTaxable = multiplyRound(taxablePay, periodsPerYear);
    const res = annualIncomeTax(annualTaxable, code, rates);
    incomeTaxPerPeriod = Math.floor(res.tax / periodsPerYear);
    if (res.taperApplied) {
      warnings.push({
        code: 'TAPER_APPLIED',
        severity: 'info',
        message: 'Your Personal Allowance is reduced because your income is over £100,000. HMRC usually collects this by changing your tax code.',
      });
    }
    if (res.kLimitApplied) {
      warnings.push({ code: 'K_CODE_LIMIT_APPLIED', severity: 'info', message: 'Tax has been capped at 50% of pay, the limit for K codes.' });
    }
  }

  // 4. NI, student loans.
  const niThresholds = rates.nationalInsurance[period];
  const eeNi = employeeNi(grossPay, niThresholds, rates, niCategory);
  const studentLoan = studentLoanDeduction(grossPay, input.studentLoan ?? null, period, rates);
  const postgraduateLoan = postgraduateLoanDeduction(grossPay, input.postgraduateLoan ?? false, period, rates);

  const holidayPayIncluded = Math.round((grossPay * rates.holidayPayBp) / (10_000 + rates.holidayPayBp));
  const netPay = grossPay - incomeTaxPerPeriod - eeNi - employeePensionDeducted - studentLoan - postgraduateLoan;

  const perPeriod: PayLines = {
    assignmentIncome: assignment,
    umbrellaMargin: margin.amount,
    employerNi: rec.employerNi,
    apprenticeshipLevy: rec.apprenticeshipLevy,
    employerPension: pension.employerFundedFromAssignment ? rec.employerPension : 0,
    unallocated: rec.unallocated,
    contractualGross: rec.contractualGross,
    salarySacrifice: rec.salarySacrifice,
    grossPay,
    holidayPayIncluded,
    incomeTax: incomeTaxPerPeriod,
    employeeNi: eeNi,
    employeePension: employeePensionDeducted,
    studentLoan,
    postgraduateLoan,
    netPay,
  };
  const annual = scaleLines(perPeriod, periodsPerYear);

  if (pension.method === 'reliefAtSource' && multiplyRound(taxablePay, periodsPerYear) > rates.personalAllowance.annual + (rates.incomeTax.rUK.bands[0]?.upTo ?? 0)) {
    warnings.push({
      code: 'RELIEF_AT_SOURCE_HIGHER_RATE',
      severity: 'info',
      message: 'As a higher-rate taxpayer you can claim extra pension tax relief through Self Assessment. It is not included here.',
    });
  }

  // National Living Wage check (needs hours).
  let effectiveHourlyRate: Pence | null = null;
  const annualDays = daysPerWeek * weeksPerYear;
  if (hoursPerDay) {
    const hoursPerPeriod = period === 'weekly' ? hoursPerDay * daysPerWeek : (hoursPerDay * daysPerWeek * weeksPerYear) / 12;
    const basicHourly = Math.floor((grossPay - holidayPayIncluded) / hoursPerPeriod);
    if (basicHourly < rates.nationalLivingWage.age21AndOverPerHour) {
      warnings.push({
        code: 'BELOW_NATIONAL_LIVING_WAGE',
        severity: 'warning',
        message: `Basic pay works out at £${(basicHourly / 100).toFixed(2)} an hour, below the National Living Wage of £${(
          rates.nationalLivingWage.age21AndOverPerHour / 100
        ).toFixed(2)} for workers aged 21 and over.`,
      });
    }
    effectiveHourlyRate = Math.round(annual.netPay / (annualDays * hoursPerDay));
  }

  const assumptions: ResolvedAssumptions = {
    taxYear: rates.taxYear,
    rate: ratePence,
    rateUnit,
    hoursPerDay,
    daysPerWeek,
    weeksPerYear,
    payFrequency: period,
    periodsPerYear,
    marginDescription: margin.description,
    taxCode: code.input,
    region: code.region,
    niCategory,
    pension: {
      employeePercent: p.employeePercent,
      employerPercent: p.employerPercent,
      basis: p.basis,
      method: p.method,
      employerFundedFromAssignment: p.employerFundedFromAssignment,
    },
    studentLoan: input.studentLoan ?? null,
    postgraduateLoan: input.postgraduateLoan ?? false,
    apprenticeshipLevy,
  };

  const perWeekWorked = Math.round(annual.netPay / weeksPerYear);
  return {
    assumptions,
    perPeriod,
    annual,
    takeHome: {
      perWeekWorked,
      perTwoWeeksWorked: perWeekWorked * 2,
      perMonthAverage: Math.round(annual.netPay / 12),
      perYear: annual.netPay,
    },
    retentionBp: annual.assignmentIncome > 0 ? Math.round((annual.netPay * 10_000) / annual.assignmentIncome) : 0,
    effectiveDayRate: Math.round(annual.netPay / annualDays),
    effectiveHourlyRate,
    annualPensionContributions: multiplyRound(
      employeePensionGross + rec.salarySacrifice + rec.employerPension,
      periodsPerYear,
    ),
    warnings,
  };
}
