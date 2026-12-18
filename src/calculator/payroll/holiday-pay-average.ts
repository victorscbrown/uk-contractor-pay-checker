import type { Pence } from "../money";

export interface HolidayPayReferenceWeek {
  weekEndingDate: string;
  normalRemunerationPence: Pence;
  hoursWorked: number;
  eligible: boolean;
}
export interface HolidayPayAverageInput {
  holidayStartDate: string;
  weeks: HolidayPayReferenceWeek[];
  /** UTC weekday on which the worker's complete pay week ends: Sunday=0 ... Saturday=6. */
  weekEndingDay?: number;
}
export interface HolidayPayAverageResult {
  weeksConsidered: number;
  totalNormalRemunerationPence: Pence;
  totalHoursWorked: number;
  averageWeeklyPayPence: Pence | null;
  averageHourlyRatePence: Pence | null;
  oldestWeekEndingDate: string | null;
  newestWeekEndingDate: string | null;
  latestCompleteWeekEndingDate: string;
  earliestAllowedWeekEndingDate: string;
  warnings: string[];
}
function validDate(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) &&
    new Date(v).toISOString().slice(0,10) === v;
}
function isoDate(date: Date): string { return date.toISOString().slice(0,10); }
function utcDate(value: string): Date { return new Date(value + "T00:00:00Z"); }

/**
 * Selects up to 52 eligible paid complete weeks. The 104-week window is
 * anchored to the last complete pay week before holiday starts, not the
 * holiday start date itself. The weekday check validates the supplied
 * week-ending convention; the caller remains responsible for complete data.
 */
export function calculateHolidayPayAverage(input: HolidayPayAverageInput): HolidayPayAverageResult {
  if (!validDate(input.holidayStartDate)) throw new RangeError("Holiday start date must be a valid ISO date");
  if (!Array.isArray(input.weeks)) throw new RangeError("Reference weeks must be an array");
  const weekEndingDay = input.weekEndingDay ?? 6;
  if (!Number.isInteger(weekEndingDay) || weekEndingDay < 0 || weekEndingDay > 6)
    throw new RangeError("Week-ending day must be an integer from 0 (Sunday) to 6 (Saturday)");

  const holidayStart = utcDate(input.holidayStartDate);
  const dayBeforeHoliday = new Date(holidayStart.getTime() - 86400000);
  const daysBack = (dayBeforeHoliday.getUTCDay() - weekEndingDay + 7) % 7;
  const latestCompleteWeekEnd = new Date(dayBeforeHoliday.getTime() - daysBack * 86400000);
  const earliestAllowedWeekEnd = new Date(latestCompleteWeekEnd.getTime() - 103 * 7 * 86400000);
  const latestDate = isoDate(latestCompleteWeekEnd);
  const earliestDate = isoDate(earliestAllowedWeekEnd);

  const seen = new Set<string>();
  for (const w of input.weeks) {
    if (!validDate(w.weekEndingDate)) throw new RangeError("Each week ending date must be a valid ISO date");
    if (seen.has(w.weekEndingDate)) throw new RangeError("Reference week dates must be unique");
    seen.add(w.weekEndingDate);
    const date = utcDate(w.weekEndingDate);
    if (date.getUTCDay() !== weekEndingDay)
      throw new RangeError("Each reference week must end on the selected pay-week ending day");
    if (w.weekEndingDate > latestDate)
      throw new RangeError("Reference weeks must be complete weeks ending before the holiday starts");
    if (w.weekEndingDate < earliestDate)
      throw new RangeError("Reference weeks cannot be more than 104 complete weeks before the holiday");
    if (!Number.isSafeInteger(w.normalRemunerationPence) || w.normalRemunerationPence < 0)
      throw new RangeError("Normal remuneration must be non-negative integer pence");
    if (!Number.isFinite(w.hoursWorked) || w.hoursWorked < 0)
      throw new RangeError("Hours worked must be non-negative");
    if (typeof w.eligible !== "boolean") throw new RangeError("Week eligibility must be specified");
  }

  const selected = input.weeks.filter(w => w.eligible && w.normalRemunerationPence > 0)
    .sort((a,b) => b.weekEndingDate.localeCompare(a.weekEndingDate)).slice(0,52);
  const pay = selected.reduce((s,w) => s + w.normalRemunerationPence,0);
  const hours = selected.reduce((s,w) => s + w.hoursWorked,0);
  if (!Number.isSafeInteger(pay)) throw new RangeError("Total remuneration exceeds safe integer range");
  if (!Number.isFinite(hours)) throw new RangeError("Total hours worked must be finite");
  return {
    weeksConsidered:selected.length, totalNormalRemunerationPence:pay, totalHoursWorked:hours,
    averageWeeklyPayPence:selected.length ? Math.round(pay/selected.length) : null,
    averageHourlyRatePence:hours > 0 ? Math.round(pay/hours) : null,
    oldestWeekEndingDate:selected.length ? selected[selected.length-1].weekEndingDate : null,
    newestWeekEndingDate:selected.length ? selected[0].weekEndingDate : null,
    latestCompleteWeekEndingDate:latestDate,
    earliestAllowedWeekEndingDate:earliestDate,
    warnings:[
      "Week eligibility and normal remuneration must be classified from payroll records in line with the worker's circumstances.",
      "Include relevant regular overtime, commission and status-related payments where legally required; bonus treatment depends on its nature.",
      "If fewer than 52 eligible paid weeks exist in the 104 complete-week window, use those available. If none exist, a fair-pay assessment is required.",
      "The average hourly rate is unavailable if selected weeks contain no hours worked."
    ]
  };
}
