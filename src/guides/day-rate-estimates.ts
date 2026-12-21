import { poundsToPence } from "../calculator/money";
import { qualifyingEarningsBand } from "../calculator/payroll/employee-pension";
import { calculateUmbrellaTakeHome, type UmbrellaTakeHomeResult } from "../calculator/payroll/umbrella-take-home";
import { DEFAULT_WEEKS_WORKED, projectAnnualTakeHome, type AnnualProjection } from "../calculator/payroll/annual-projection";
import { EMPLOYER_NI_RATE, EMPLOYER_NI_THRESHOLDS, WEEKS_PER_PERIOD } from "../calculator/payroll/standard-inputs";

/**
 * Assumptions behind every figure in the guides. They match the calculator's
 * defaults, with the calculator's illustrative £20 weekly margin.
 */
export const GUIDE_ASSUMPTIONS = {
  daysPerWeek: 5,
  weeksWorked: DEFAULT_WEEKS_WORKED,
  weeklyMargin: 20,
  taxCode: "1257L",
  jurisdiction: "england",
  employeePensionRate: 5,
  employerPensionRate: 3,
  levyRate: 0.5
} as const;

export interface DayRateEstimate {
  dayRate: number;
  /** A full working month, paid monthly. */
  month: UmbrellaTakeHomeResult;
  year: AnnualProjection;
  /** Yearly take-home as a share of the year's assignment income (0 to 1). */
  shareKept: number;
}

export function estimateForDayRate(dayRate: number): DayRateEstimate {
  const a = GUIDE_ASSUMPTIONS;
  const weeks = WEEKS_PER_PERIOD.monthly;
  const month = calculateUmbrellaTakeHome({
    assignment: {
      assignmentIncome: poundsToPence(dayRate * a.daysPerWeek * weeks),
      umbrellaMargin: poundsToPence(a.weeklyMargin * weeks),
      employerNiThreshold: poundsToPence(EMPLOYER_NI_THRESHOLDS.monthly),
      employerNiRate: EMPLOYER_NI_RATE,
      apprenticeshipLevyRate: a.levyRate,
      employerPensionRate: a.employerPensionRate,
      employerPensionQualifyingEarnings: qualifyingEarningsBand("monthly")
    },
    payroll: {
      frequency: "monthly",
      periodNumber: 1,
      jurisdiction: a.jurisdiction,
      taxCode: a.taxCode,
      payeBasis: "non-cumulative",
      pension: { employeeRatePercent: a.employeePensionRate, taxReliefMethod: "relief-at-source" }
    }
  });
  const year = projectAnnualTakeHome({
    period: month,
    frequency: "monthly",
    weeksWorked: a.weeksWorked,
    taxCode: a.taxCode,
    jurisdiction: a.jurisdiction
  });
  const yearAssignmentIncome = poundsToPence(dayRate * a.daysPerWeek * a.weeksWorked);
  return { dayRate, month, year, shareKept: year.netTakeHomePay / yearAssignmentIncome };
}
