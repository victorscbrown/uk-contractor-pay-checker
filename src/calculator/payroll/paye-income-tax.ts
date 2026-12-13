import type { Pence } from "../money";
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

const PAYE_LIMITATION_WARNING = "PAYE limitations: K codes, M/N/T and other special suffixes, prior-employer adjustments, special tax-code notices, week 53, extra fortnightly or four-weekly paydays and the statutory PAYE deduction cap are not modelled.";

const PERIODS: Record<PayFrequency, number> = {
  weekly: 52,
  fortnightly: 26,
  "four-weekly": 13,
  monthly: 12
};

type ParsedCode = { jurisdiction: TaxJurisdiction; allowanceCode: number | null; flatRate: number | null; noTax: boolean };

function parseTaxCode(raw: string, defaultJurisdiction: TaxJurisdiction): ParsedCode {
  const code = raw.toUpperCase().replace(/\s+/g, "");
  if (/^K\d+[A-Z]?$/.test(code) || /^SK\d+[A-Z]?$/.test(code) || /^CK\d+[A-Z]?$/.test(code)) {
    throw new RangeError("K codes are not supported by this estimator. Check the tax treatment with your umbrella payroll team.");
  }
  const prefix = code.startsWith("S") ? "S" : code.startsWith("C") ? "C" : "";
  const jurisdiction = prefix === "S" ? "scotland" : prefix === "C" ? "wales" : defaultJurisdiction;
  const body = prefix ? code.slice(1) : code;
  if (prefix === "S" && (body === "D0" || body === "D1")) {
    throw new RangeError("Scottish flat-rate D codes are not supported in this estimator");
  }
  if (body === "NT") return { jurisdiction, allowanceCode: 0, flatRate: null, noTax: true };
  if (body === "BR") return { jurisdiction, allowanceCode: null, flatRate: 20, noTax: false };
  if (body === "D0") return { jurisdiction, allowanceCode: null, flatRate: 40, noTax: false };
  if (body === "D1") return { jurisdiction, allowanceCode: null, flatRate: 45, noTax: false };
  if (body === "0T") return { jurisdiction, allowanceCode: 0, flatRate: null, noTax: false };
  const match = body.match(/^(\d{1,4})([A-Z])?$/);
  if (!match) throw new RangeError("Unsupported tax code. This estimator supports standard numeric codes (with or without L), BR, D0, D1, 0T and NT, with S or C prefixes for Scottish or Welsh codes.");
  if (match[2] !== undefined && match[2] !== "L") {
    throw new RangeError("Unsupported tax-code suffix. This estimator supports standard numeric codes (with or without L), BR, D0, D1, 0T and NT. M, N, T and other special suffixes require separate payroll treatment.");
  }
  return { jurisdiction, allowanceCode: Number(match[1]), flatRate: null, noTax: false };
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

function freePayForCode(code: number, frequency: PayFrequency): Pence {
  if (code === 0) return 0;
  const weekly = frequency !== "monthly";
  const divisor = weekly ? 52 : 12;
  const quotient = Math.floor((code - 1) / 500);
  const remainder = code - quotient * 500;
  const remainderAnnualPounds = remainder * 10 + 9;
  // HMRC rounds the first-period free pay up to the next penny.
  const remainderFreePay = Math.ceil((remainderAnnualPounds * 100) / divisor);
  const blockFreePay = weekly ? 9_616 : 41_667;
  return remainderFreePay + quotient * blockFreePay;
}

function allowanceToDate(code: number, frequency: PayFrequency, periodNumber: number): Pence {
  const weekly = frequency !== "monthly";
  const periodsPerPayment = frequency === "fortnightly" ? 2 : frequency === "four-weekly" ? 4 : 1;
  const freePayPerPeriod = freePayForCode(code, weekly ? "weekly" : "monthly");
  return freePayPerPeriod * periodsPerPayment * periodNumber;
}

function taxRoundedDownToPence(taxable: Pence, jurisdiction: TaxJurisdiction, periodFraction: number): Pence {
  // HMRC first rounds cumulative taxable pay down to whole pounds, then
  // calculates tax to four decimal places of a pound and rounds down to pence.
  let remainingPounds = Math.floor(taxable / 100);
  let taxPounds = 0;
  for (const band of bandsFor(jurisdiction)) {
    if (remainingPounds <= 0) break;
    const limitPounds = Number.isFinite(band.width)
      ? (band.width / 100) * periodFraction
      : Number.POSITIVE_INFINITY;
    const slicePounds = Math.min(remainingPounds, limitPounds);
    taxPounds += (slicePounds * band.rate) / 100;
    remainingPounds -= slicePounds;
  }
  const fourDecimalPounds = Math.floor(taxPounds * 10_000 + 1e-7) / 10_000;
  return Math.floor(fourDecimalPounds * 100 + 1e-7);
}

function flatRateTaxRoundedDown(taxable: Pence, rate: number): Pence {
  return Math.floor(Math.floor(taxable / 100) * rate + 1e-7);
}

/**
 * Indicative PAYE Income Tax for one pay period. Implements HMRC's published
 * free-pay, whole-pound taxable-pay and downward-to-penny tax rounding rules
 * for supported standard suffix, BR, D0, D1 and NT codes. It does not model
 * the regulatory deduction cap, week-53 rules, K codes, prior-employer
 * adjustments, special suffixes or every payroll notice scenario.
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
  const basisWarnings = [
    PAYE_LIMITATION_WARNING,
    ...(input.basis === "cumulative"
      ? ["Cumulative PAYE assumes the supplied year-to-date gross pay, Income Tax paid and (where applicable) net-pay pension contributions are accurate for this employment. Payroll corrections or adjustments not reflected in those figures will affect the estimate."]
      : [])
  ];
  const fraction = input.basis === "cumulative" ? input.periodNumber / periods : 1 / periods;
  const allowance = parsed.allowanceCode === null ? 0 : allowanceToDate(parsed.allowanceCode, input.frequency, input.basis === "cumulative" ? input.periodNumber : 1);

  if (parsed.noTax) {
    return { estimatedTaxThisPeriod: 0, cumulativeTaxLiability: 0, periodAllowance: allowance, basis: input.basis, frequency: input.frequency, periodNumber: input.periodNumber, warnings: ["NT tax code: no PAYE Income Tax estimated.", ...basisWarnings] };
  }

  if (parsed.flatRate !== null) {
    const taxable = input.basis === "cumulative"
      ? (input.grossPayToDate ?? input.currentPeriodGrossPay)
      : input.currentPeriodGrossPay;
    if (input.basis === "cumulative" && input.grossPayToDate === undefined) throw new RangeError("Cumulative basis requires grossPayToDate");
    const liability = flatRateTaxRoundedDown(taxable, parsed.flatRate);
    const paid = input.basis === "cumulative" ? (input.taxPaidToDate ?? 0) : 0;
    return { estimatedTaxThisPeriod: liability - paid, cumulativeTaxLiability: liability, periodAllowance: 0, basis: input.basis, frequency: input.frequency, periodNumber: input.periodNumber, warnings: ["Flat-rate tax code applied; actual payroll may include adjustments.", ...basisWarnings] };
  }

  if (input.basis === "cumulative" && input.grossPayToDate === undefined) {
    throw new RangeError("Cumulative basis requires grossPayToDate");
  }
  const gross = input.basis === "cumulative" ? input.grossPayToDate! : input.currentPeriodGrossPay;
  const taxable = Math.max(0, gross - allowance);
  const liability = taxRoundedDownToPence(taxable, parsed.jurisdiction, fraction);
  const paid = input.basis === "cumulative" ? (input.taxPaidToDate ?? 0) : 0;
  const currentTax = input.basis === "cumulative"
    ? liability - paid
    : taxRoundedDownToPence(Math.max(0, input.currentPeriodGrossPay - allowance), parsed.jurisdiction, fraction);

  return {
    estimatedTaxThisPeriod: currentTax,
    cumulativeTaxLiability: liability,
    periodAllowance: allowance,
    basis: input.basis,
    frequency: input.frequency,
    periodNumber: input.periodNumber,
    warnings: ["Indicative PAYE estimate using HMRC published free-pay and tax-rounding rules for supported codes.", ...basisWarnings]
  };
}
