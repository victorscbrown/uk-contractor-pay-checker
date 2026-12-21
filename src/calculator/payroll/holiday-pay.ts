import { type Pence } from "../money";
import { calculateHolidayEntitlement } from "./holiday-entitlement";

export type HolidayPayWorkerCategory = "irregular-hours" | "part-year" | "regular-hours";
export type HolidayPayTreatment = "accrue-and-pay-when-taken" | "rolled-up";

export interface HolidayPayInput {
  workerCategory: HolidayPayWorkerCategory;
  /** ISO date on which the current leave year began. */
  leaveYearStartDate: string;
  treatment: HolidayPayTreatment;
  hoursWorked: number;
  /** Pay for work done in this period, excluding holiday pay, in pence. */
  workPay: Pence;
  /** Current hourly rate used to value the accrued-hours estimate, in pence. */
  currentHourlyRate: Pence;
  openingAccruedHolidayHours?: number;
  openingAccruedTotalHolidayHours?: number;
  statutoryCapHours?: number;
  holidayHoursTaken?: number;
  /** Applicable average holiday-pay hourly rate, required when leave is taken. */
  holidayPayHourlyRate?: Pence;
}

export interface HolidayPayResult {
  workerCategory: Exclude<HolidayPayWorkerCategory, "regular-hours">;
  treatment: HolidayPayTreatment;
  accrualRatePercent: number;
  accruedHolidayHoursThisPeriod: number;
  openingAccruedHolidayHours: number;
  holidayHoursTaken: number;
  closingAccruedHolidayHours: number;
  openingAccruedTotalHolidayHours: number;
  closingAccruedTotalHolidayHours: number;
  statutoryCapHours: number | null;
  statutoryCapReached: boolean | null;
  accruedHolidayPayValuePence: Pence;
  holidayPayForLeavePence: Pence;
  rolledUpHolidayPayPence: Pence;
  additionalTaxableGrossPayPence: Pence;
  holidayPayCashThisPeriodPence: Pence;
  warnings: string[];
}

const ACCRUAL_RATE_PERCENT = 12.07;
const REFORM_EFFECTIVE_DATE = "2024-04-01";

/** GOV.UK rolled-up holiday-pay rounding, with all monetary values in pence. */
export function calculateRolledUpHolidayPayPence(workPay: Pence): Pence {
  assertNonNegativeMoney(workPay, "Work pay");
  return Math.round(Math.round(workPay / 100) * ACCRUAL_RATE_PERCENT);
}

/**
 * Splits a gross amount that already includes rolled-up holiday pay into the pay for work and
 * the 12.07% holiday pay on it, exactly to the penny. Returns null when no split reconciles.
 */
export function splitRolledUpGrossPence(gross: Pence): { workPay: Pence; holidayPay: Pence } | null {
  assertNonNegativeMoney(gross, "Gross pay");
  let workPay = Math.floor(gross / 1.1207);
  while (workPay > 0 && workPay + calculateRolledUpHolidayPayPence(workPay) > gross) workPay--;
  while (workPay + calculateRolledUpHolidayPayPence(workPay) < gross) workPay++;
  const holidayPay = calculateRolledUpHolidayPayPence(workPay);
  return workPay + holidayPay === gross ? { workPay, holidayPay } : null;
}

function assertNonNegativeMoney(value: number, name: string): asserts value is Pence {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer number of pence`);
  }
}

function assertNonNegativeNumber(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number`);
  }
}

/**
 * Period-level statutory holiday estimate for eligible irregular-hours and
 * part-year workers. This is not a complete leave-year entitlement ledger.
 *
 * Rolled-up holiday pay is only accepted for eligible workers whose leave
 * year began on or after 1 April 2024. Accrued leave is tracked separately
 * from payroll gross; holiday pay enters gross pay only when actually paid.
 */
export function estimateHolidayPay(input: HolidayPayInput): HolidayPayResult {
  if (input.workerCategory !== "irregular-hours" &&
      input.workerCategory !== "part-year" &&
      input.workerCategory !== "regular-hours") {
    throw new RangeError("Unsupported worker category");
  }
  if (input.treatment !== "accrue-and-pay-when-taken" && input.treatment !== "rolled-up") {
    throw new RangeError("Unsupported holiday pay treatment");
  }
  if (input.workerCategory === "regular-hours") {
    throw new RangeError("The 12.07% accrual and rolled-up method is not supported for regular-hours workers");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.leaveYearStartDate) ||
      Number.isNaN(Date.parse(input.leaveYearStartDate)) ||
      new Date(input.leaveYearStartDate).toISOString().slice(0, 10) !== input.leaveYearStartDate) {
    throw new RangeError("Leave year start date must be a valid ISO date (YYYY-MM-DD)");
  }
  if (input.leaveYearStartDate < REFORM_EFFECTIVE_DATE) {
    throw new RangeError("The selected statutory accrual and rolled-up rules require a leave year beginning on or after 1 April 2024");
  }

  assertNonNegativeNumber(input.hoursWorked, "Hours worked");
  assertNonNegativeMoney(input.workPay, "Work pay");
  assertNonNegativeMoney(input.currentHourlyRate, "Current hourly rate");

  const openingAccruedHolidayHours = input.openingAccruedHolidayHours ?? 0;
  const openingAccruedTotalHolidayHours = input.openingAccruedTotalHolidayHours ?? openingAccruedHolidayHours;
  const holidayHoursTaken = input.holidayHoursTaken ?? 0;
  assertNonNegativeNumber(openingAccruedHolidayHours, "Opening available holiday hours");
  assertNonNegativeNumber(openingAccruedTotalHolidayHours, "Opening total accrued holiday hours");
  assertNonNegativeNumber(holidayHoursTaken, "Holiday hours taken");
  if (openingAccruedHolidayHours > openingAccruedTotalHolidayHours) {
    throw new RangeError("Opening available holiday hours cannot exceed opening total accrued holiday hours");
  }
  if (input.statutoryCapHours !== undefined) {
    assertNonNegativeNumber(input.statutoryCapHours, "Statutory cap hours");
    if (input.openingAccruedTotalHolidayHours === undefined) {
      throw new RangeError("Opening total accrued holiday hours are required when applying the statutory cap");
    }
  }

  const entitlement = input.statutoryCapHours === undefined ? null : calculateHolidayEntitlement({
    hoursWorkedThisPeriod: input.hoursWorked,
    openingAvailableHours: openingAccruedHolidayHours,
    openingAccruedTotalHours: openingAccruedTotalHolidayHours,
    statutoryCapHours: input.statutoryCapHours,
    hoursTaken: holidayHoursTaken
  });
  const rawAccruedHours = input.hoursWorked * ACCRUAL_RATE_PERCENT / 100;
  const accruedHolidayHoursThisPeriod = entitlement?.accruedHoursThisPeriod ?? Math.floor(rawAccruedHours + 0.5);
  const totalAvailableHours = openingAccruedHolidayHours + accruedHolidayHoursThisPeriod;
  if (!entitlement && holidayHoursTaken > totalAvailableHours) {
    throw new RangeError("Holiday hours taken cannot exceed the accrued balance plus this period's accrual");
  }

  let holidayPayForLeavePence = 0;
  if (holidayHoursTaken > 0 && input.treatment === "accrue-and-pay-when-taken") {
    if (input.holidayPayHourlyRate === undefined) {
      throw new RangeError("Holiday pay hourly rate is required when holiday is taken");
    }
    assertNonNegativeMoney(input.holidayPayHourlyRate, "Holiday pay hourly rate");
    holidayPayForLeavePence = Math.round(holidayHoursTaken * input.holidayPayHourlyRate);
  } else if (input.holidayPayHourlyRate !== undefined) {
    assertNonNegativeMoney(input.holidayPayHourlyRate, "Holiday pay hourly rate");
  }

  // GOV.UK worked examples first round total pay / 100 to the nearest penny,
  // then multiply by 12.07 and round the resulting holiday pay to the penny.
  // workPay is stored in pence, so the first rounded value is also pence;
  // multiplying that by 12.07 gives the final holiday-pay amount in pence.
  const rolledUpHolidayPayPence = input.treatment === "rolled-up"
    ? calculateRolledUpHolidayPayPence(input.workPay)
    : 0;
  // Rolled-up pay changes when holiday pay is paid, not whether leave accrues
  // or is taken. Keep the available-hours balance in both payment modes.
  const closingAccruedHolidayHours = entitlement?.closingAvailableHours ?? totalAvailableHours - holidayHoursTaken;
  const closingAccruedTotalHolidayHours = entitlement?.closingAccruedTotalHours ?? openingAccruedTotalHolidayHours + accruedHolidayHoursThisPeriod;
  // Rolled-up pay is already paid alongside normal pay, so no unpaid holiday-pay
  // liability is carried forward even though the leave-hours balance is tracked.
  const accruedHolidayPayValuePence = input.treatment === "rolled-up"
    ? 0
    : Math.round(closingAccruedHolidayHours * input.currentHourlyRate);

  const additionalTaxableGrossPayPence = rolledUpHolidayPayPence + holidayPayForLeavePence;

  return {
    workerCategory: input.workerCategory,
    treatment: input.treatment,
    accrualRatePercent: ACCRUAL_RATE_PERCENT,
    accruedHolidayHoursThisPeriod,
    openingAccruedHolidayHours,
    holidayHoursTaken,
    closingAccruedHolidayHours,
    openingAccruedTotalHolidayHours,
    closingAccruedTotalHolidayHours,
    statutoryCapHours: input.statutoryCapHours ?? null,
    statutoryCapReached: entitlement?.capReached ?? null,
    accruedHolidayPayValuePence,
    holidayPayForLeavePence,
    rolledUpHolidayPayPence,
    additionalTaxableGrossPayPence,
    holidayPayCashThisPeriodPence: additionalTaxableGrossPayPence,
    warnings: [
      input.statutoryCapHours === undefined ? "Period-level estimate is uncapped because no working-pattern-based statutory cap was supplied." : "The statutory 5.6-week cap is applied using the cap in hours supplied for the worker working pattern. The caller remains responsible for accurate leave-year opening balances.",
      "An agency or umbrella worker is not automatically an irregular-hours or part-year worker. Classification depends on the contract and actual working pattern.",
      "Rolled-up holiday pay is only available for eligible irregular-hours and part-year workers for leave years beginning on or after 1 April 2024. It must be paid with normal pay and shown separately on the payslip; workers must still be able to take leave.",
      "For leave taken under the accrue-and-pay method, the caller must supply the applicable average holiday-pay hourly rate. The 52-week reference-period calculation is available separately; rolled-up pay is not paid a second time when leave is taken.",
      "The estimate does not calculate additional holiday accrual during sickness or statutory family leave, or the average holiday-pay payments due during those periods when rolled-up holiday pay is used.",
      "This calculator does not retain annual-leave records. In Great Britain, since 6 April 2026, employers must keep adequate records showing compliance with statutory annual-leave and holiday-pay duties and retain them for six years.",
      "Accrued holiday pay value is an indicative liability at the supplied current hourly rate, not a payroll deduction. Accrued holiday pay is excluded from current gross until paid.",
      "Do not add rolled-up holiday pay and a separate holiday payment for the same entitlement."
    ]
  };
}
