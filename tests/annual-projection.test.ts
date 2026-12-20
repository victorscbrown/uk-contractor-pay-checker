import { describe, expect, it } from "vitest";
import { projectAnnualTakeHome } from "../src/calculator/payroll/annual-projection";
import { calculateUmbrellaTakeHome } from "../src/calculator/payroll/umbrella-take-home";
import { qualifyingEarningsBand } from "../src/calculator/payroll/employee-pension";
import { estimateAnnualIncomeTax, type TaxJurisdiction } from "../src/calculator/tax/income-tax";
import type { PayFrequency } from "../src/calculator/payroll/paye-income-tax";

const WEEKS: Record<PayFrequency, number> = { weekly: 1, fortnightly: 2, "four-weekly": 4, monthly: 52 / 12 };
const EMPLOYER_NI: Record<PayFrequency, number> = { weekly: 9_600, fortnightly: 19_300, "four-weekly": 38_500, monthly: 41_700 };

// Mirrors the calculator's default inputs: 5 days a week, £25 weekly margin,
// 0.5% levy, auto-enrolment pension 5% employee (relief at source) + 3% employer.
function period(dayRate: number, opts: { frequency?: PayFrequency; pension?: boolean; taxCode?: string; jurisdiction?: TaxJurisdiction } = {}) {
  const frequency = opts.frequency ?? "monthly";
  const pension = opts.pension ?? true;
  const weeks = WEEKS[frequency];
  return calculateUmbrellaTakeHome({
    assignment: {
      assignmentIncome: Math.round(dayRate * 5 * weeks * 100),
      umbrellaMargin: Math.round(25 * weeks * 100),
      employerNiThreshold: EMPLOYER_NI[frequency],
      employerNiRate: 15,
      apprenticeshipLevyRate: 0.5,
      employerPensionRate: pension ? 3 : 0,
      employerPensionQualifyingEarnings: qualifyingEarningsBand(frequency)
    },
    payroll: {
      frequency,
      periodNumber: 1,
      jurisdiction: opts.jurisdiction ?? "england",
      taxCode: opts.taxCode ?? "1257L",
      payeBasis: "non-cumulative",
      ...(pension ? { pension: { employeeRatePercent: 5, taxReliefMethod: "relief-at-source" as const } } : {})
    }
  });
}

function project(dayRate: number, weeksWorked: number, opts: Parameters<typeof period>[1] = {}) {
  return projectAnnualTakeHome({
    period: period(dayRate, opts),
    frequency: opts.frequency ?? "monthly",
    weeksWorked,
    taxCode: opts.taxCode ?? "1257L",
    jurisdiction: opts.jurisdiction ?? "england"
  });
}

describe("annual take-home projection", () => {
  it("projects £500/day over the default 46 weeks", () => {
    const year = project(500, 46);
    expect(year.weeksWorked).toBe(46);
    expect(year.grossEmploymentPay).toBe(9_813_467);
    expect(year.netTakeHomePay).toBe(6_615_400);
    expect(year.monthlyAverage).toBe(551_283);
    expect(year.allowanceTaperTax).toBe(0);
  });

  it("keeps tax-free allowance for weeks off rather than scaling payday tax", () => {
    const p = period(500);
    const naive = p.netTakeHomePay * 12 * (46 / 52);
    const year = project(500, 46);
    expect(year.netTakeHomePay).toBeGreaterThan(naive + 140_000);
    expect(year.netTakeHomePay).toBeLessThan(naive + 150_000);
  });

  it("matches twelve paydays when paid every week below £100,000", () => {
    const p = period(300);
    const year = project(300, 52);
    expect(Math.abs(year.netTakeHomePay - p.netTakeHomePay * 12)).toBeLessThan(500);
    expect(year.allowanceTaperTax).toBe(0);
  });

  it("gives the same year whether paid weekly or monthly", () => {
    const monthly = project(400, 46);
    const weekly = project(400, 46, { frequency: "weekly" });
    expect(Math.abs(monthly.netTakeHomePay - weekly.netTakeHomePay)).toBeLessThan(2_000);
  });

  it("removes £1 of allowance for every £2 above £100,000", () => {
    const year = project(600, 46, { pension: false });
    expect(year.adjustedNetIncome).toBeGreaterThan(10_000_000);
    expect(year.adjustedNetIncome).toBeLessThan(12_514_000);
    const expectedReduction = Math.floor(Math.floor((year.adjustedNetIncome - 10_000_000) / 100) / 2) * 100;
    expect(year.allowanceReduction).toBe(expectedReduction);
    expect(year.allowanceTaperTax).toBeGreaterThan(0);
    // Tax-code rounding to £10 keeps the PAYE result within a few pounds of the annual liability.
    const taxable = year.grossEmploymentPay;
    expect(Math.abs(year.incomeTax - estimateAnnualIncomeTax(taxable, "england"))).toBeLessThan(1_000);
  });

  it("applies the £100,000 test after gross relief-at-source pension contributions", () => {
    const withPension = project(600, 46);
    const p = period(600);
    const rasGross = Math.round(p.pension!.grossEmployeeContribution * 12 * (46 / 52));
    const taxable = Math.round(p.taxableGrossForPaye * 12 * (46 / 52));
    expect(withPension.adjustedNetIncome).toBe(taxable - rasGross);
  });

  it("removes the whole allowance at high pay", () => {
    const year = project(1_000, 52, { pension: false });
    expect(year.allowanceReduction).toBe(1_257_000);
    expect(Math.abs(year.incomeTax - estimateAnnualIncomeTax(year.grossEmploymentPay, "england"))).toBeLessThan(1_000);
  });

  it("uses Scottish bands for an S code", () => {
    const year = project(700, 46, { pension: false, taxCode: "S1257L", jurisdiction: "scotland" });
    expect(year.allowanceTaperTax).toBeGreaterThan(0);
    expect(Math.abs(year.incomeTax - estimateAnnualIncomeTax(year.grossEmploymentPay, "scotland"))).toBeLessThan(1_000);
  });

  it("leaves flat-rate codes alone", () => {
    const year = project(700, 46, { pension: false, taxCode: "BR" });
    expect(year.allowanceTaperTax).toBe(0);
    expect(year.allowanceReduction).toBe(0);
  });

  it("rejects weeks outside 1 to 52 or part weeks", () => {
    expect(() => project(500, 0)).toThrow(RangeError);
    expect(() => project(500, 53)).toThrow(RangeError);
    expect(() => project(500, 45.5)).toThrow(RangeError);
  });
  it("pins £500/day paid every week, where the £100,000 allowance test applies", () => {
    const year = project(500, 52);
    expect(year.adjustedNetIncome).toBe(10_873_344);
    expect(year.allowanceTaperTax).toBe(174_800);
    expect(year.netTakeHomePay).toBe(7_139_504);
  });
});
