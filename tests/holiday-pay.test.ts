import { describe, expect, it } from "vitest";
import { estimateHolidayPay } from "../src/calculator/payroll/holiday-pay";
import { poundsToPence } from "../src/calculator/money";

const base = {
  workerCategory: "irregular-hours" as const,
  leaveYearStartDate: "2026-04-06",
  treatment: "accrue-and-pay-when-taken" as const,
  hoursWorked: 100,
  workPay: poundsToPence(2_500),
  currentHourlyRate: poundsToPence(25)
};

describe("2026/27 holiday pay estimator", () => {
  it("accrues 12.07% of hours and rounds to the nearest whole hour", () => {
    const result = estimateHolidayPay(base);
    expect(result.accruedHolidayHoursThisPeriod).toBe(12);
    expect(result.closingAccruedHolidayHours).toBe(12);
    expect(result.accruedHolidayPayValuePence).toBe(poundsToPence(300));
    expect(result.additionalTaxableGrossPayPence).toBe(0);
    expect(result.holidayPayCashThisPeriodPence).toBe(0);
  });

  it("matches the GOV.UK 68-hour statutory accrual example", () => {
    const result = estimateHolidayPay({ ...base, hoursWorked: 68 });
    expect(result.accruedHolidayHoursThisPeriod).toBe(8);
  });

  it("discloses protected-absence and six-year recordkeeping exclusions", () => {
    const result = estimateHolidayPay(base);
    expect(result.warnings.join(" ")).toMatch(/sickness or statutory family leave/i);
    expect(result.warnings.join(" ")).toMatch(/working-pattern-based statutory cap was supplied/i);
    expect(result.warnings.join(" ")).toMatch(/retain them for six years/i);
  });

  it("rounds accrued hours down below 30 minutes and up at 30 minutes", () => {
    expect(estimateHolidayPay({ ...base, hoursWorked: 4 }).accruedHolidayHoursThisPeriod).toBe(0);
    expect(estimateHolidayPay({ ...base, hoursWorked: 5 }).accruedHolidayHoursThisPeriod).toBe(1);
  });

  it("pays holiday taken from accrued balance and reduces the balance", () => {
    const result = estimateHolidayPay({
      ...base,
      openingAccruedHolidayHours: 20,
      holidayHoursTaken: 8,
      holidayPayHourlyRate: poundsToPence(30)
    });
    expect(result.accruedHolidayHoursThisPeriod).toBe(12);
    expect(result.closingAccruedHolidayHours).toBe(24);
    expect(result.holidayPayForLeavePence).toBe(poundsToPence(240));
    expect(result.additionalTaxableGrossPayPence).toBe(poundsToPence(240));
  });

  it("matches the GOV.UK £1,000 rolled-up holiday-pay example", () => {
    const result = estimateHolidayPay({
      ...base, treatment: "rolled-up", workPay: poundsToPence(1_000)
    });
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(120.70));
  });

  it("matches the GOV.UK £364.70 rolled-up pay worked example", () => {
    const result = estimateHolidayPay({
      ...base,
      treatment: "rolled-up",
      workPay: poundsToPence(364.70)
    });
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(44.06));
  });

  it("follows the GOV.UK intermediate rounding method for rolled-up pay", () => {
    const result = estimateHolidayPay({
      ...base, treatment: "rolled-up", workPay: poundsToPence(100.05)
    });
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(12.07));
  });

  it("calculates rolled-up holiday pay at 12.07% of period work pay", () => {
    const result = estimateHolidayPay({ ...base, treatment: "rolled-up" });
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(301.75));
    expect(result.closingAccruedHolidayHours).toBe(12);
    expect(result.accruedHolidayPayValuePence).toBe(0);
    expect(result.additionalTaxableGrossPayPence).toBe(poundsToPence(301.75));
  });

  it("tracks leave taken under rolled-up pay without paying holiday pay twice", () => {
    const result = estimateHolidayPay({
      ...base,
      treatment: "rolled-up",
      openingAccruedHolidayHours: 20,
      holidayHoursTaken: 8
    });
    expect(result.accruedHolidayHoursThisPeriod).toBe(12);
    expect(result.closingAccruedHolidayHours).toBe(24);
    expect(result.holidayPayForLeavePence).toBe(0);
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(301.75));
    expect(result.additionalTaxableGrossPayPence).toBe(poundsToPence(301.75));
    expect(result.accruedHolidayPayValuePence).toBe(0);
  });

  it("applies the statutory cap without reducing total accrued entitlement when leave is taken", () => {
    const result = estimateHolidayPay({
      ...base,
      hoursWorked: 100,
      openingAccruedHolidayHours: 10,
      openingAccruedTotalHolidayHours: 98,
      statutoryCapHours: 100,
      holidayHoursTaken: 5,
      holidayPayHourlyRate: poundsToPence(25)
    });
    expect(result.accruedHolidayHoursThisPeriod).toBe(2);
    expect(result.closingAccruedHolidayHours).toBe(7);
    expect(result.closingAccruedTotalHolidayHours).toBe(100);
    expect(result.statutoryCapReached).toBe(true);
    expect(result.holidayPayForLeavePence).toBe(poundsToPence(125));
  });

  it("requires the opening total accrued balance when a statutory cap is supplied", () => {
    expect(() => estimateHolidayPay({ ...base, statutoryCapHours: 100 })).toThrow(/Opening total accrued holiday hours are required/);
  });

  it("rejects an available opening balance greater than total accrued entitlement without a cap", () => {
    expect(() => estimateHolidayPay({
      ...base,
      openingAccruedHolidayHours: 12,
      openingAccruedTotalHolidayHours: 10
    })).toThrow(/Opening available holiday hours cannot exceed opening total accrued holiday hours/);
  });

  it("does not accrue beyond the cap under rolled-up holiday pay", () => {
    const result = estimateHolidayPay({
      ...base,
      treatment: "rolled-up",
      openingAccruedHolidayHours: 8,
      openingAccruedTotalHolidayHours: 98,
      statutoryCapHours: 100,
      holidayHoursTaken: 4
    });
    expect(result.accruedHolidayHoursThisPeriod).toBe(2);
    expect(result.closingAccruedHolidayHours).toBe(6);
    expect(result.closingAccruedTotalHolidayHours).toBe(100);
    expect(result.holidayPayForLeavePence).toBe(0);
    expect(result.rolledUpHolidayPayPence).toBe(poundsToPence(301.75));
  });

  it("supports part-year workers", () => {
    expect(estimateHolidayPay({ ...base, workerCategory: "part-year" }).accruedHolidayHoursThisPeriod).toBe(12);
  });

  it("rejects the 12.07% method for regular-hours workers", () => {
    expect(() => estimateHolidayPay({ ...base, workerCategory: "regular-hours" })).toThrow(/not supported for regular-hours/);
  });

  it("rejects leave years before the reform date", () => {
    expect(() => estimateHolidayPay({ ...base, leaveYearStartDate: "2024-03-31" })).toThrow(/on or after 1 April 2024/);
  });

  it("rejects taking more holiday than the available accrued balance", () => {
    expect(() => estimateHolidayPay({
      ...base, holidayHoursTaken: 13, holidayPayHourlyRate: poundsToPence(25)
    })).toThrow(/cannot exceed the accrued balance/);
  });

  it("requires a holiday rate when leave is taken and validates money inputs", () => {
    expect(() => estimateHolidayPay({ ...base, holidayHoursTaken: 1 })).toThrow(/hourly rate is required/);
    expect(() => estimateHolidayPay({ ...base, workPay: -1 })).toThrow(/Work pay/);
  });
});
