import { describe, expect, it } from 'vitest';
import { employeeNi, employerNi } from '../src/engine/nationalInsurance';
import { getRates } from '../src/engine/rates';
import { reconcileAssignment } from '../src/engine/reconcile';
import { postgraduateLoanDeduction, studentLoanDeduction } from '../src/engine/studentLoan';

const rates = getRates('2026-27');
const weekly = rates.nationalInsurance.weekly;
const monthly = rates.nationalInsurance.monthly;

describe('National Insurance', () => {
  it('matches the GOV.UK worked example: £1,000 a week costs £58.66', () => {
    // GOV.UK "National Insurance rates and categories" example for 2026/27.
    expect(employeeNi(100_000, weekly, rates)).toBe(5_866);
  });

  it('charges nothing at or below the primary threshold', () => {
    expect(employeeNi(24_200, weekly, rates)).toBe(0);
  });

  it('works on monthly thresholds', () => {
    // (4,189 - 1,048) x 8% = 251.28 + 811 x 2% = 16.22
    expect(employeeNi(500_000, monthly, rates)).toBe(26_750);
  });

  it('category C pays no employee NI', () => {
    expect(employeeNi(100_000, weekly, rates, 'C')).toBe(0);
  });

  it('employer NI is 15% above £96 a week', () => {
    expect(employerNi(100_000, weekly, rates)).toBe(13_560);
    expect(employerNi(9_600, weekly, rates)).toBe(0);
  });
});

describe('student loans', () => {
  it('Plan 2: 9% above £565.09 a week, rounded down to the pound', () => {
    // 434.91 x 9% = 39.14 -> £39
    expect(studentLoanDeduction(100_000, 'plan2', 'weekly', rates)).toBe(3_900);
  });
  it('postgraduate loan: 6% above £403.84 a week', () => {
    // 596.16 x 6% = 35.77 -> £35
    expect(postgraduateLoanDeduction(100_000, true, 'weekly', rates)).toBe(3_500);
  });
  it('nothing below the threshold or with no plan', () => {
    expect(studentLoanDeduction(40_000, 'plan1', 'weekly', rates)).toBe(0);
    expect(studentLoanDeduction(100_000, null, 'weekly', rates)).toBe(0);
  });
});

describe('assignment reconciliation', () => {
  const noPension = {
    employeeBp: 0,
    employerBp: 0,
    basis: 'qualifying' as const,
    method: 'netPay' as const,
    employerFundedFromAssignment: true,
  };

  it('solves gross pay so that gross + employer NI + levy uses the funds exactly', () => {
    // £2,000 - £25 margin = £1,975 available. Closed form (1,975 + 14.40) / 1.155 = 1,722.42.
    const r = reconcileAssignment(197_500, { period: 'weekly', rates, pension: noPension, apprenticeshipLevy: true });
    expect(r.grossPay).toBe(172_243);
    expect(r.employerNi).toBe(24_396);
    expect(r.apprenticeshipLevy).toBe(861);
    expect(r.grossPay + r.employerNi + r.apprenticeshipLevy + r.unallocated).toBe(197_500);
    expect(r.unallocated).toBeGreaterThanOrEqual(0);
    expect(r.unallocated).toBeLessThan(5);
  });

  it('never spends more than is available', () => {
    for (const available of [1, 9_600, 50_000, 123_457, 400_000]) {
      const r = reconcileAssignment(available, {
        period: 'weekly',
        rates,
        pension: { ...noPension, employeeBp: 500, employerBp: 300 },
        apprenticeshipLevy: true,
      });
      expect(r.cost).toBeLessThanOrEqual(available);
      expect(r.unallocated).toBeLessThan(5);
    }
  });

  it('pays more gross when there is no levy', () => {
    const withLevy = reconcileAssignment(197_500, { period: 'weekly', rates, pension: noPension, apprenticeshipLevy: true });
    const noLevy = reconcileAssignment(197_500, { period: 'weekly', rates, pension: noPension, apprenticeshipLevy: false });
    expect(noLevy.grossPay).toBeGreaterThan(withLevy.grossPay);
  });
});
