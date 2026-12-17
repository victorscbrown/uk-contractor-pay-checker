import { describe, expect, it } from 'vitest';
import { calculate } from '../src/engine';

// Benchmark grid: £150 to £1,000 a day in £50 steps. Every result must reconcile
// to the penny and take-home must rise with the rate. External comparison figures
// (HMRC umbrella tool, ContractorUK) are recorded in docs/calculation-spec.md.
const rates = Array.from({ length: 18 }, (_, i) => 150 + i * 50);

describe.each(['weekly', 'monthly'] as const)('benchmark grid, %s payroll', (payFrequency) => {
  const results = rates.map((rate) =>
    calculate({ rate, daysPerWeek: 5, payFrequency, margin: { type: 'fixed', amount: 25, per: 'week' }, studentLoan: 'plan2' }),
  );

  it.each(rates.map((rate, i) => [rate, i] as const))('£%i a day reconciles to the penny', (_rate, i) => {
    const p = results[i]!.perPeriod;
    expect(p.umbrellaMargin + p.employerNi + p.apprenticeshipLevy + p.employerPension + p.grossPay + p.unallocated).toBe(
      p.assignmentIncome,
    );
    expect(p.grossPay - p.incomeTax - p.employeeNi - p.employeePension - p.studentLoan - p.postgraduateLoan).toBe(p.netPay);
    expect(p.unallocated).toBeLessThan(5);
    expect(p.netPay).toBeGreaterThan(0);
  });

  it('take-home rises with every step in the rate', () => {
    for (let i = 1; i < results.length; i++) {
      expect(results[i]!.takeHome.perYear).toBeGreaterThan(results[i - 1]!.takeHome.perYear);
    }
  });
});
