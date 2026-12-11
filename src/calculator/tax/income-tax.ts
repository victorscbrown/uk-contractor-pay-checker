import { percentageOf, type Pence } from "../money";
import { TAX_YEAR_2026_27 } from "../../rules/2026-27";

export type TaxJurisdiction = "england" | "wales" | "northern-ireland" | "scotland";

function taxOnBands(taxableIncome: Pence, bands: readonly { width: number; rate: number }[]): Pence {
  let remaining = taxableIncome;
  let tax = 0;
  for (const band of bands) {
    if (remaining <= 0) break;
    const slice = Math.min(remaining, band.width);
    tax += percentageOf(slice, band.rate);
    remaining -= slice;
  }
  return tax;
}

/** Annual liability estimate on employment income only; not a payslip PAYE engine. */
export function estimateAnnualIncomeTax(
  annualEmploymentIncome: Pence,
  jurisdiction: TaxJurisdiction,
  otherAdjustedNetIncome: Pence = 0
): Pence {
  if (annualEmploymentIncome < 0 || otherAdjustedNetIncome < 0) throw new RangeError("Income cannot be negative");
  const totalIncome = annualEmploymentIncome + otherAdjustedNetIncome;
  const taper = Math.max(0, Math.floor((totalIncome - TAX_YEAR_2026_27.personalAllowanceTaperStarts) / 2));
  const allowance = Math.max(0, TAX_YEAR_2026_27.personalAllowance - taper);
  const taxable = Math.max(0, annualEmploymentIncome - allowance);
  const bands = jurisdiction === "scotland" ? TAX_YEAR_2026_27.scotlandBands : TAX_YEAR_2026_27.rUKBands;
  return taxOnBands(taxable, bands);
}
