import { describe, expect, it } from 'vitest';
import { calculate, InputError, type CalculationInput } from '../src/engine';

const base: CalculationInput = {
  rate: 400,
  daysPerWeek: 5,
  margin: { type: 'fixed', amount: 25, per: 'week' },
};

describe('worked example from the brief: £400/day, 5 days, £25/week margin, defaults', () => {
  const r = calculate(base);

  it('uses the documented defaults', () => {
    expect(r.assumptions.weeksPerYear).toBe(46);
    expect(r.assumptions.taxCode).toBe('1257L');
    expect(r.assumptions.pension.employeePercent).toBe(5);
    expect(r.assumptions.pension.employerPercent).toBe(3);
    expect(r.assumptions.payFrequency).toBe('weekly');
  });

  it('reconciles the assignment income line by line', () => {
    const p = r.perPeriod;
    expect(p.assignmentIncome).toBe(200_000);
    expect(p.umbrellaMargin).toBe(2_500);
    expect(
      p.umbrellaMargin + p.employerNi + p.apprenticeshipLevy + p.employerPension + p.grossPay + p.unallocated,
    ).toBe(p.assignmentIncome);
  });

  it('reconciles gross pay to net pay line by line', () => {
    const p = r.perPeriod;
    expect(p.grossPay - p.incomeTax - p.employeeNi - p.employeePension - p.studentLoan - p.postgraduateLoan).toBe(
      p.netPay,
    );
  });

  it('gives about £1,195 a week and 60% retention (regression snapshot)', () => {
    expect(r.perPeriod.grossPay).toBe(170_043);
    expect(r.perPeriod.netPay).toBe(119_548);
    expect(r.takeHome.perWeekWorked).toBe(119_548);
    expect(r.takeHome.perTwoWeeksWorked).toBe(239_096);
    expect(r.takeHome.perYear).toBe(119_548 * 46);
    expect(r.takeHome.perMonthAverage).toBe(Math.round((119_548 * 46) / 12));
    expect(r.retentionBp).toBe(5_977);
  });

  it('shows holiday pay as part of gross, not on top', () => {
    // 1,700.43 x 12.07 / 112.07 = 183.14
    expect(r.perPeriod.holidayPayIncluded).toBe(18_314);
    expect(r.perPeriod.holidayPayIncluded).toBeLessThan(r.perPeriod.grossPay);
  });

  it('has no warnings', () => {
    expect(r.warnings).toEqual([]);
  });
});

describe('benchmarks against ContractorUK published retention (5 days, 46 weeks, ~£25/week margin, 5% pension)', () => {
  // ContractorUK: "roughly 65% at £250 a day, 60% at £400 and 54% at £600".
  const retention = (rate: number) => calculate({ ...base, rate }).retentionBp / 100;
  it.each([
    [250, 65],
    [400, 60],
    [600, 54],
  ])('£%i a day keeps about %i%%', (rate, expected) => {
    expect(Math.abs(retention(rate) - expected)).toBeLessThan(1.5);
  });

  it('retention falls as the rate rises', () => {
    expect(retention(200)).toBeGreaterThan(retention(400));
    expect(retention(400)).toBeGreaterThan(retention(800));
  });
});

describe('pay frequency', () => {
  it('monthly and weekly payroll agree for a full 52-week year', () => {
    const weekly = calculate({ ...base, weeksPerYear: 52 });
    const monthly = calculate({ ...base, weeksPerYear: 52, payFrequency: 'monthly' });
    expect(monthly.assumptions.periodsPerYear).toBe(12);
    expect(Math.abs(monthly.takeHome.perYear - weekly.takeHome.perYear)).toBeLessThan(5_00);
  });

  it('with gaps between contracts, monthly payroll charges 12 margins while weekly charges one per week paid', () => {
    // A real payroll timing effect, not a rounding error: weekly pay only incurs the
    // margin and uses the NI and pension thresholds for weeks actually paid.
    const weekly = calculate(base);
    const monthly = calculate({ ...base, payFrequency: 'monthly' });
    expect(weekly.annual.umbrellaMargin).toBe(2_500 * 46);
    expect(monthly.annual.umbrellaMargin).toBe(Math.round((2_500 * 52) / 12) * 12);
    expect(Math.abs(monthly.takeHome.perYear - weekly.takeHome.perYear)).toBeLessThan(600_00);
  });

  it('converts a weekly margin to a monthly one on a 52-week year', () => {
    const monthly = calculate({ ...base, payFrequency: 'monthly' });
    expect(monthly.perPeriod.umbrellaMargin).toBe(Math.round((2_500 * 52) / 12));
  });
});

describe('inputs and options', () => {
  it('supports hourly rates', () => {
    const r = calculate({ ...base, rate: 50, rateUnit: 'hour', hoursPerDay: 8 });
    expect(r.perPeriod.assignmentIncome).toBe(200_000);
    expect(r.effectiveHourlyRate).not.toBeNull();
  });

  it('supports percentage margins', () => {
    const r = calculate({ ...base, margin: { type: 'percent', percent: 1 } });
    expect(r.perPeriod.umbrellaMargin).toBe(2_000);
  });

  it('opting out of the pension raises take-home today', () => {
    const optedOut = calculate({ ...base, pension: { employeePercent: 0, employerPercent: 0 } });
    expect(optedOut.perPeriod.netPay).toBeGreaterThan(calculate(base).perPeriod.netPay);
    expect(optedOut.annualPensionContributions).toBe(0);
  });

  it('salary sacrifice beats the net pay arrangement because NI is saved', () => {
    const netPay = calculate(base);
    const sacrifice = calculate({ ...base, pension: { employeePercent: 5, employerPercent: 3, method: 'salarySacrifice' } });
    expect(sacrifice.perPeriod.salarySacrifice).toBeGreaterThan(0);
    expect(sacrifice.perPeriod.netPay + sacrifice.perPeriod.salarySacrifice).toBeGreaterThan(
      netPay.perPeriod.netPay + netPay.perPeriod.employeePension,
    );
  });

  it('relief at source deducts 80% of the contribution', () => {
    const r = calculate({ ...base, pension: { employeePercent: 5, employerPercent: 3, method: 'reliefAtSource' } });
    const netPayVersion = calculate(base);
    expect(r.perPeriod.employeePension).toBe(Math.ceil(netPayVersion.perPeriod.employeePension * 0.8));
    expect(r.warnings.map((w) => w.code)).toContain('RELIEF_AT_SOURCE_HIGHER_RATE');
  });

  it('applies student and postgraduate loans', () => {
    const r = calculate({ ...base, studentLoan: 'plan2', postgraduateLoan: true });
    expect(r.perPeriod.studentLoan).toBeGreaterThan(0);
    expect(r.perPeriod.postgraduateLoan).toBeGreaterThan(0);
  });

  it('Scottish taxpayers pay more tax at this level of income', () => {
    const scot = calculate({ ...base, region: 'scotland' });
    expect(scot.assumptions.region).toBe('scotland');
    expect(scot.perPeriod.incomeTax).toBeGreaterThan(calculate(base).perPeriod.incomeTax);
  });

  it('an S code switches to Scottish rates and says so', () => {
    const r = calculate({ ...base, taxCode: 'S1257L' });
    expect(r.assumptions.region).toBe('scotland');
    expect(r.warnings.map((w) => w.code)).toContain('REGION_FROM_TAX_CODE');
  });

  it('an emergency code charges more tax over a part year and warns', () => {
    const cumulative = calculate(base);
    const w1 = calculate({ ...base, taxCode: '1257L W1' });
    expect(w1.perPeriod.incomeTax).toBeGreaterThan(cumulative.perPeriod.incomeTax);
    expect(w1.warnings.map((w) => w.code)).toContain('NON_CUMULATIVE_CODE');
  });

  it('warns when basic pay falls below the National Living Wage', () => {
    const r = calculate({ ...base, rate: 100, hoursPerDay: 8 });
    expect(r.warnings.map((w) => w.code)).toContain('BELOW_NATIONAL_LIVING_WAGE');
  });

  it('flags pension contributions below the auto-enrolment minimum', () => {
    const r = calculate({ ...base, pension: { employeePercent: 2, employerPercent: 1 } });
    expect(r.warnings.map((w) => w.code)).toContain('PENSION_BELOW_MINIMUM');
  });

  it('warns when the margin swallows the whole rate', () => {
    const r = calculate({ ...base, rate: 4, daysPerWeek: 5, margin: { type: 'fixed', amount: 25, per: 'week' } });
    expect(r.perPeriod.netPay).toBe(0);
    expect(r.warnings.map((w) => w.code)).toContain('POT_NOT_POSITIVE');
  });
});

describe('validation', () => {
  it.each([
    [{ ...base, rate: 0 }, 'rate'],
    [{ ...base, daysPerWeek: 8 }, 'daysPerWeek'],
    [{ ...base, weeksPerYear: 60 }, 'weeksPerYear'],
    [{ ...base, rateUnit: 'hour' as const }, 'hoursPerDay'],
    [{ ...base, pension: { employeePercent: 150, employerPercent: 3 } }, 'pension.employeePercent'],
  ])('rejects invalid input (%#)', (input, field) => {
    try {
      calculate(input);
      throw new Error('expected an error');
    } catch (e) {
      expect(e).toBeInstanceOf(InputError);
      expect((e as InputError).field).toBe(field);
    }
  });
});
