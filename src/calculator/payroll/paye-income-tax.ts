import { percentageOf, roundPence, type Pence } from "../money";
import type { TaxJurisdiction } from "../tax/income-tax";

export type PayFrequency = "weekly" | "fortnightly" | "four-weekly" | "monthly";
export type PayeBasis = "cumulative" | "non-cumulative";

export type PayePeriodInput = {
  currentPeriodGrossPay: Pence;
  frequency: PayFrequency;
  periodNumber: number;
  jurisdiction: TaxJurisdiction;
  taxCode: string;
  basis: PayeBasis;
  /** Required for cumulative calculations: taxable gross pay from 6 April to this payday. */
  grossPayToDate?: Pence;
  /** PAYE Income Tax already deducted earlier in this tax year. */
  taxPaidToDate?: Pence;
};

export type PayePeriodResult = {
  estimatedTaxThisPeriod: Pence;
  cumulativeTaxLiability: Pence;
  periodAllowance: Pence;
  basis: PayeBasis;
  frequency: PayFrequency;
  periodNumber: number;
  warnings: string[];
};

const PERIODS: Record<PayFrequency, number> = {
  weekly: 52,
  fortnightly: 26,
  "four-weekly": 13,
  monthly: 12
};

type ParsedCode = { jurisdiction: TaxJurisdiction; allowance: Pence | null; flatRate: number | null; noTax: boolean };

function parseTaxCode(raw: string, defaultJurisdiction: TaxJurisdiction): ParsedCode {
  const code = raw.toUpperCase().replace(/\s+/g, "");
  if (/^K\d+[A-Z]?$/.test(code) || /^SK\d+[A-Z]?$/.test(code) || /^CK\d+[A-Z]?$/.test(code)) {
    throw new RangeError("K codes are not supported in this estimator");
  }
  const prefix = code.startsWith("S") ? "S" : code.startsWith("C") ? "C" : "";
  const jurisdiction = prefix === "S" ? "scotland" : prefix === "C" ? "wales" : defaultJurisdiction;
  const body = prefix ? code.slice(1) : code;
  if (prefix === "S" && (body === "D0" || body === "D1")) {
    throw new RangeError("Scottish flat-rate D codes are not supported in this estimator");
  }
  if (body === "NT") return { jurisdiction, allowance: 0, flatRate: null, noTax: true };
  if (body === "BR") return { jurisdiction, allowance: 0, flatRate: 20, noTax: false };
  if (body === "D0") return { jurisdiction, allowance: 0, flatRate: 40, noTax: false };
  if (body === "D1") return { jurisdiction, allowance: 0, flatRate: 45, noTax: false };
  if (body === "0T") return { jurisdiction, allowance: 0, flatRate: null, noTax: false };
  const match = body.match(/^(\d{1,4})([A-Z])?$/);
  if (!match) throw new RangeError("Unsupported tax code. Use a standard numeric code ending in L, BR, D0, D1, 0T or NT.");
  if (match[2] !== undefined && match[2] !== "L") {
    throw new RangeError("Unsupported tax-code suffix. M, N, T and other suffixes require separate allowance or payroll treatment.");
  }
  return { jurisdiction, allowance: Number(match[1]) * 1_000, flatRate: null, noTax: false };
}

function bandsFor(jurisdiction: TaxJurisdiction): { width: number; rate: number }[] {
  if (jurisdiction === "scotland") return [
    { width: 396_700, rate: 19 },
    { width: 1_298_900, rate: 20 },
    { width: 1_413_600, rate: 21 },
    { width: 3_133_800, rate: 42 },
    { width: 6_271_000, rate: 45 },
    { width: Number.POSITIVE_INFINITY, rate: 48 }
  ];
  return [
    { width: 3_770_000, rate: 20 },
    { width: 8_744_000, rate: 40 },
    { width: Number.POSITIVE_INFINITY, rate: 45 }
  ];
}

function progressiveTax(taxable: Pence, jurisdiction: TaxJurisdiction, periodFraction: number): Pence {
  let remaining = taxable;
  let tax = 0;
  for (const band of bandsFor(jurisdiction)) {
    if (remaining <= 0) break;
    const limit = Number.isFinite(band.width) ? roundPence(band.width * periodFraction) : Number.POSITIVE_INFINITY;
    const slice = Math.min(remaining, limit);
    tax += percentageOf(slice, band.rate);
    remaining -= slice;
  }
  return tax;
}

/**
 * Indicative PAYE Income Tax for one pay period. Cumulative mode estimates
 * tax due to date on year-to-date gross pay, then deducts tax already paid.
 * It does not reproduce HMRC tax-table rounding, week-53 rules, K codes,
 * previous-employer adjustments or every suffix and special code.
 */
export function estimatePayeIncomeTax(input: PayePeriodInput): PayePeriodResult {
  if (!Number.isSafeInteger(input.currentPeriodGrossPay) || input.currentPeriodGrossPay < 0) {
    throw new RangeError("Current-period gross pay must be non-negative integer pence");
  }
  const periods = PERIODS[input.frequency];
  if (!periods) throw new RangeError("Unsupported pay frequency");
  if (input.basis !== "cumulative" && input.basis !== "non-cumulative") {
    throw new RangeError("Unsupported PAYE basis");
  }
  if (input.basis === "cumulative" && input.periodNumber > 1 && input.taxPaidToDate === undefined) {
    throw new RangeError("Cumulative PAYE after period 1 requires taxPaidToDate");
  }
  if (input.grossPayToDate !== undefined &&
      (!Number.isSafeInteger(input.grossPayToDate) || input.grossPayToDate < 0)) {
    throw new RangeError("Gross pay to date must be non-negative integer pence");
  }
  if (input.taxPaidToDate !== undefined &&
      (!Number.isSafeInteger(input.taxPaidToDate) || input.taxPaidToDate < 0)) {
    throw new RangeError("Tax paid to date must be non-negative integer pence");
  }
  if (!Number.isInteger(input.periodNumber) || input.periodNumber < 1 || input.periodNumber > periods) {
    throw new RangeError("Period number must be within the selected standard tax-year pay periods");
  }
  const parsed = parseTaxCode(input.taxCode, input.jurisdiction);
  const fraction = input.basis === "cumulative" ? input.periodNumber / periods : 1 / periods;
  const allowance = parsed.allowance === null ? 0 : roundPence(parsed.allowance * fraction);

  if (parsed.noTax) {
    return { estimatedTaxThisPeriod: 0, cumulativeTaxLiability: 0, periodAllowance: allowance, basis: input.basis, frequency: input.frequency, periodNumber: input.periodNumber, warnings: ["NT tax code: no PAYE Income Tax estimated."] };
  }

  if (parsed.flatRate !== null) {
    const taxable = input.basis === "cumulative"
      ? (input.grossPayToDate ?? input.currentPeriodGrossPay)
      : input.currentPeriodGrossPay;
    if (input.basis === "cumulative" && input.grossPayToDate === undefined) throw new RangeError("Cumulative basis requires grossPayToDate");
    const liability = percentageOf(taxable, parsed.flatRate);
    const paid = input.basis === "cumulative" ? (input.taxPaidToDate ?? 0) : 0;
    return { estimatedTaxThisPeriod: liability - paid, cumulativeTaxLiability: liability, periodAllowance: 0, basis: input.basis, frequency: input.frequency, periodNumber: input.periodNumber, warnings: ["Flat-rate tax code applied; actual payroll may include adjustments."] };
  }

  if (input.basis === "cumulative" && input.grossPayToDate === undefined) {
    throw new RangeError("Cumulative basis requires grossPayToDate");
  }
  const gross = input.basis === "cumulative" ? input.grossPayToDate! : input.currentPeriodGrossPay;
  const taxable = Math.max(0, gross - allowance);
  const liability = progressiveTax(taxable, parsed.jurisdiction, fraction);
  const paid = input.basis === "cumulative" ? (input.taxPaidToDate ?? 0) : 0;
  const currentTax = input.basis === "cumulative"
    ? liability - paid
    : progressiveTax(Math.max(0, input.currentPeriodGrossPay - allowance), parsed.jurisdiction, fraction);

  return {
    estimatedTaxThisPeriod: currentTax,
    cumulativeTaxLiability: liability,
    periodAllowance: allowance,
    basis: input.basis,
    frequency: input.frequency,
    periodNumber: input.periodNumber,
    warnings: ["Indicative period PAYE estimate; HMRC tax-table rounding and special payroll cases are not fully reproduced."]
  };
}
