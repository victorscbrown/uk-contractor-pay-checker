import type { AssignmentCostInput, AssignmentReconciliation } from "../assignment/types";
import { reconcileAssignment } from "../assignment/reconcile";
import type { Pence } from "../money";
import { calculateHolidayPayAverage, type HolidayPayAverageInput, type HolidayPayAverageResult } from "./holiday-pay-average";
import { estimateHolidayPay, type HolidayPayInput, type HolidayPayResult } from "./holiday-pay";

export interface UmbrellaHolidayIntegrationInput {
  assignment: AssignmentCostInput;
  /** Work pay excludes holiday pay. It must reconcile to the assignment gross once holiday pay is included. */
  holiday: Omit<HolidayPayInput, "holidayPayHourlyRate">;
  /** Required when holiday is taken; contains the complete available 104-week history. */
  referencePeriod?: HolidayPayAverageInput;
}
export interface UmbrellaHolidayIntegrationResult {
  assignment: AssignmentReconciliation;
  holiday: HolidayPayResult;
  referencePeriodAverage: HolidayPayAverageResult | null;
  workPayPence: Pence;
  holidayPayIncludedInGrossPence: Pence;
  taxableGrossPayPence: Pence;
  reconciliationDifferencePence: Pence;
}

/**
 * Integrates holiday pay into umbrella gross employment pay.
 * Holiday pay is a component of gross pay, not an amount added on top of
 * the assignment's reconciled gross a second time.
 */
export function reconcileUmbrellaPayWithHoliday(input: UmbrellaHolidayIntegrationInput): UmbrellaHolidayIntegrationResult {
  const taken = input.holiday.holidayHoursTaken ?? 0;
  let average: HolidayPayAverageResult | null = null;
  let holidayPayHourlyRate: Pence | undefined;

  if (taken > 0 && input.holiday.treatment === "accrue-and-pay-when-taken") {
    if (!input.referencePeriod) {
      throw new RangeError("A 52-week holiday-pay reference period is required when holiday is taken and paid");
    }
    average = calculateHolidayPayAverage(input.referencePeriod);
    if (average.averageHourlyRatePence === null) {
      throw new RangeError("The reference period does not contain sufficient paid hours to calculate an hourly holiday-pay rate");
    }
    holidayPayHourlyRate = average.averageHourlyRatePence;
  }

  const holiday = estimateHolidayPay({ ...input.holiday, holidayPayHourlyRate });
  const assignment = reconcileAssignment(input.assignment);
  const totalComponents = input.holiday.workPay + holiday.additionalTaxableGrossPayPence;
  const reconciliationDifferencePence = assignment.grossEmploymentPay - totalComponents;

  if (!Number.isSafeInteger(totalComponents)) {
    throw new RangeError("Work pay plus holiday pay exceeds the safe integer range");
  }
  if (reconciliationDifferencePence !== 0) {
    throw new RangeError(
      "Holiday and work pay must exactly reconcile to gross employment pay; holiday pay must not be added on top of the assignment gross"
    );
  }

  return {
    assignment,
    holiday,
    referencePeriodAverage: average,
    workPayPence: input.holiday.workPay,
    holidayPayIncludedInGrossPence: holiday.additionalTaxableGrossPayPence,
    taxableGrossPayPence: assignment.grossEmploymentPay,
    reconciliationDifferencePence
  };
}
