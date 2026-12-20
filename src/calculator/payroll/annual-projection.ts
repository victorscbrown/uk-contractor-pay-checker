import type { Pence } from "../money";
import type { TaxJurisdiction } from "../tax/income-tax";
import { TAX_YEAR_2026_27 } from "../../rules/2026-27";
import { estimatePayeIncomeTax, type PayFrequency } from "./paye-income-tax";
import type { UmbrellaTakeHomeResult } from "./umbrella-take-home";

export const DEFAULT_WEEKS_WORKED = 46;

const PERIODS: Record<PayFrequency, number> = {
  weekly: 52,
  fortnightly: 26,
  "four-weekly": 13,
  monthly: 12
};

export interface AnnualProjectionInput {
  /** The calculated pay period for a period in which you work. */
  period: UmbrellaTakeHomeResult;
  frequency: PayFrequency;
  /** Weeks a year you are paid for work (1 to 52). Weeks off earn nothing and cost nothing. */
  weeksWorked: number;
  taxCode: string;
  jurisdiction: TaxJurisdiction;
}

export interface AnnualProjection {
  weeksWorked: number;
  grossEmploymentPay: Pence;
  incomeTax: Pence;
  /** Employee NI, employee pension from pay and student loans over the year. */
  otherEmployeeDeductions: Pence;
  netTakeHomePay: Pence;
  /** Yearly take-home spread over 12 months. */
  monthlyAverage: Pence;
  /** Income used for the £100,000 allowance test: taxable pay less gross relief-at-source pension contributions. */
  adjustedNetIncome: Pence;
  /** Tax-free allowance lost above £100,000, in pence. Zero when not applicable. */
  allowanceReduction: Pence;
  /** Extra Income Tax the year owes because of the lost allowance, which payslips under the entered code do not deduct. */
  allowanceTaperTax: Pence;
}

const STANDARD_CODE = /^([SC]?)(\d{1,4})L?$/;

/**
 * Projects a year of umbrella pay from one working pay period.
 *
 * Period-based deductions (employee NI, pension, student loans) and employer
 * costs apply only in periods you are paid, so they scale with weeks worked.
 * Income Tax is worked out once for the year's taxable pay under the tax code,
 * as cumulative PAYE settles it by year end: tax-free allowance for weeks off is
 * not lost. Above £100,000 of adjusted net income the allowance is reduced by
 * £1 for every £2, as HMRC does by lowering the tax code.
 */
export function projectAnnualTakeHome(input: AnnualProjectionInput): AnnualProjection {
  const { period, frequency, jurisdiction } = input;
  const weeksWorked = input.weeksWorked;
  if (!Number.isInteger(weeksWorked) || weeksWorked < 1 || weeksWorked > 52) {
    throw new RangeError("Weeks worked per year must be a whole number from 1 to 52.");
  }
  const periods = PERIODS[frequency];
  if (!periods) throw new RangeError("Unsupported pay frequency");
  const periodsWorked = periods * (weeksWorked / 52);
  const scale = (pence: number) => Math.round(pence * periodsWorked);

  const grossEmploymentPay = scale(period.grossEmploymentPay);
  const taxablePay = scale(period.taxableGrossForPaye);
  const otherEmployeeDeductions = scale(period.totalEmployeeDeductions - period.paye.estimatedTaxThisPeriod);
  const reliefAtSourceGross = period.pension?.taxReliefMethod === "relief-at-source"
    ? scale(period.pension.grossEmployeeContribution)
    : 0;
  const adjustedNetIncome = Math.max(0, taxablePay - reliefAtSourceGross);

  const yearTax = (taxCode: string) => estimatePayeIncomeTax({
    currentPeriodGrossPay: taxablePay,
    grossPayToDate: taxablePay,
    taxPaidToDate: 0,
    frequency,
    periodNumber: periods,
    jurisdiction,
    taxCode,
    basis: "cumulative"
  }).estimatedTaxThisPeriod;

  const code = input.taxCode.toUpperCase().replace(/\s+/g, "");
  const payslipTax = yearTax(code);

  const excessPounds = Math.floor(Math.max(0, adjustedNetIncome - TAX_YEAR_2026_27.personalAllowanceTaperStarts) / 100);
  const reductionPounds = Math.floor(excessPounds / 2);
  let incomeTax = payslipTax;
  let allowanceReduction = 0;
  const match = code.match(STANDARD_CODE);
  if (reductionPounds > 0 && match) {
    const allowanceCode = Number(match[2]);
    const newCode = Math.max(0, allowanceCode - Math.ceil(reductionPounds / 10));
    allowanceReduction = Math.min(reductionPounds, allowanceCode * 10) * 100;
    if (newCode !== allowanceCode) {
      incomeTax = yearTax(newCode === 0 ? `${match[1]}0T` : `${match[1]}${newCode}L`);
    }
  }

  const netTakeHomePay = grossEmploymentPay - incomeTax - otherEmployeeDeductions;
  return {
    weeksWorked,
    grossEmploymentPay,
    incomeTax,
    otherEmployeeDeductions,
    netTakeHomePay,
    monthlyAverage: Math.round(netTakeHomePay / 12),
    adjustedNetIncome,
    allowanceReduction,
    allowanceTaperTax: incomeTax - payslipTax
  };
}
