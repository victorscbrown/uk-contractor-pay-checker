import { percentageOf, type Pence } from "./money";
import { TAX_YEAR_2026_27 } from "../rules/2026-27";

/** Annualised category A employee Class 1 NI estimate. */
export function estimateAnnualEmployeeNi(annualGrossPay: Pence): Pence {
  if (annualGrossPay < 0) throw new RangeError("Gross pay cannot be negative");
  const mainSlice = Math.max(0, Math.min(annualGrossPay, TAX_YEAR_2026_27.ni.employeeUpperEarningsLimitAnnual) - TAX_YEAR_2026_27.ni.employeePrimaryThresholdAnnual);
  const upperSlice = Math.max(0, annualGrossPay - TAX_YEAR_2026_27.ni.employeeUpperEarningsLimitAnnual);
  return percentageOf(mainSlice, TAX_YEAR_2026_27.ni.employeeMainRate)
    + percentageOf(upperSlice, TAX_YEAR_2026_27.ni.employeeUpperRate);
}

/** Annualised employer Class 1 NI category A estimate. */
export function estimateAnnualEmployerNi(annualGrossPay: Pence): Pence {
  if (annualGrossPay < 0) throw new RangeError("Gross pay cannot be negative");
  const liablePay = Math.max(0, annualGrossPay - TAX_YEAR_2026_27.ni.employerSecondaryThresholdAnnual);
  return percentageOf(liablePay, TAX_YEAR_2026_27.ni.employerRate);
}
