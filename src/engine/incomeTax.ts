import { clampToZero, divideUp, percentDown, slice, type Pence } from './money';
import type { RateSet, TaxBand } from './rates';
import { isStandardCode, type ParsedTaxCode } from './taxCode';

export interface IncomeTaxResult {
  /** Tax for the whole period of calculation (a year when cumulative, one pay period when not). */
  tax: Pence;
  allowanceUsed: Pence;
  taperApplied: boolean;
  kLimitApplied: boolean;
}

function taxOnBands(taxable: Pence, bands: TaxBand[]): Pence {
  let lower = 0;
  let total = 0;
  for (const band of bands) {
    const inBand = slice(taxable, lower, band.upTo);
    total += percentDown(inBand, band.rateBp);
    if (band.upTo === null || taxable <= band.upTo) break;
    lower = band.upTo;
  }
  return total;
}

function scaleBands(bands: TaxBand[], periodsPerYear: number): TaxBand[] {
  // Period band limits are rounded up to the whole pound, as in HMRC's tables.
  return bands.map((b) => ({
    ...b,
    upTo: b.upTo === null ? null : Math.ceil(b.upTo / periodsPerYear / 100) * 100,
  }));
}

function overridingLimit(tax: Pence, taxablePay: Pence, rates: RateSet): { tax: Pence; applied: boolean } {
  const limit = percentDown(taxablePay, rates.incomeTax.kCodeOverridingLimitBp);
  return tax > limit ? { tax: limit, applied: true } : { tax, applied: false };
}

/**
 * Annual (cumulative) income tax on a year's taxable pay.
 * The Personal Allowance taper is applied only for the standard code, because
 * HMRC normally reflects the taper through a changed code rather than in payroll.
 */
export function annualIncomeTax(
  annualTaxablePay: Pence,
  code: ParsedTaxCode,
  rates: RateSet,
): IncomeTaxResult {
  const region = rates.incomeTax[code.region];

  switch (code.kind) {
    case 'noTax':
      return { tax: 0, allowanceUsed: 0, taperApplied: false, kLimitApplied: false };
    case 'flat': {
      const rate = region.flatRateCodes[code.flatCode ?? ''];
      if (rate === undefined) throw new Error(`Unknown flat-rate code ${code.flatCode} for ${code.region}`);
      return { tax: percentDown(annualTaxablePay, rate), allowanceUsed: 0, taperApplied: false, kLimitApplied: false };
    }
    case 'k': {
      const tax = taxOnBands(annualTaxablePay + code.annualKAddition, region.bands);
      // The overriding limit is a per-period rule; with even pay it equals the annual limit.
      const limited = overridingLimit(tax, annualTaxablePay, rates);
      return { tax: limited.tax, allowanceUsed: 0, taperApplied: false, kLimitApplied: limited.applied };
    }
    case 'allowance': {
      let allowance = code.annualAllowance;
      let taperApplied = false;
      const pa = rates.personalAllowance;
      if (isStandardCode(code, pa.standardCode) && annualTaxablePay > pa.taperThreshold) {
        const reduction = Math.floor(percentDown(annualTaxablePay - pa.taperThreshold, pa.taperRateBp) / 100) * 100;
        allowance = clampToZero(allowance - reduction);
        taperApplied = true;
      }
      const taxable = clampToZero(annualTaxablePay - allowance);
      return {
        tax: taxOnBands(taxable, region.bands),
        allowanceUsed: Math.min(allowance, annualTaxablePay),
        taperApplied,
        kLimitApplied: false,
      };
    }
  }
}

/**
 * Non-cumulative (week 1 / month 1) tax for a single pay period: the allowance and
 * band limits are divided by the number of periods in a full tax year (52 or 12).
 */
export function periodIncomeTaxNonCumulative(
  periodTaxablePay: Pence,
  code: ParsedTaxCode,
  rates: RateSet,
  periodsPerFullYear: 52 | 12,
): IncomeTaxResult {
  const region = rates.incomeTax[code.region];
  const bands = scaleBands(region.bands, periodsPerFullYear);

  switch (code.kind) {
    case 'noTax':
      return { tax: 0, allowanceUsed: 0, taperApplied: false, kLimitApplied: false };
    case 'flat': {
      const rate = region.flatRateCodes[code.flatCode ?? ''];
      if (rate === undefined) throw new Error(`Unknown flat-rate code ${code.flatCode} for ${code.region}`);
      return { tax: percentDown(periodTaxablePay, rate), allowanceUsed: 0, taperApplied: false, kLimitApplied: false };
    }
    case 'k': {
      const addition = divideUp(code.annualKAddition, periodsPerFullYear);
      const tax = taxOnBands(periodTaxablePay + addition, bands);
      const limited = overridingLimit(tax, periodTaxablePay, rates);
      return { tax: limited.tax, allowanceUsed: 0, taperApplied: false, kLimitApplied: limited.applied };
    }
    case 'allowance': {
      const allowance = divideUp(code.annualAllowance, periodsPerFullYear);
      const taxable = clampToZero(periodTaxablePay - allowance);
      return {
        tax: taxOnBands(taxable, bands),
        allowanceUsed: Math.min(allowance, periodTaxablePay),
        taperApplied: false,
        kLimitApplied: false,
      };
    }
  }
}
