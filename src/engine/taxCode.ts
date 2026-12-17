import type { Pence } from './money';
import type { Region } from './rates';

/**
 * Tax code parsing. Supports the codes an umbrella payroll is likely to use:
 * - Allowance codes: 1257L, 1100M, 1385N, 500T (number x 10 + 9 = annual free pay, HMRC pay adjustment rule)
 * - 0T (no allowance)
 * - K codes: K475 (adds number x 10 + 9 to taxable pay; 50% overriding limit applies)
 * - Flat-rate codes: BR, D0, D1 (and Scottish D2, D3)
 * - NT (no tax)
 * - Prefixes: S (Scotland), C (Wales; same rates as England for 2026/27)
 * - Non-cumulative suffixes: W1, M1, X (emergency basis)
 */

export type TaxCodeKind = 'allowance' | 'k' | 'flat' | 'noTax';

export interface ParsedTaxCode {
  /** The code as entered, uppercased with spaces removed. */
  input: string;
  /** Code without the region prefix or the non-cumulative suffix, e.g. "1257L". */
  core: string;
  kind: TaxCodeKind;
  region: Region;
  /** True when the prefix itself set the region (S or C). */
  regionFromPrefix: boolean;
  nonCumulative: boolean;
  /** Annual free pay for allowance codes, in pence. */
  annualAllowance: Pence;
  /** Annual additional pay for K codes, in pence. */
  annualKAddition: Pence;
  /** Flat-rate code name, e.g. "BR", "D0". */
  flatCode: string | null;
}

export class TaxCodeError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = 'TaxCodeError';
  }
}

const SUFFIX = /(W1|M1|X)$/;
const FLAT = /^(BR|D[0-3])$/;
const ALLOWANCE = /^(\d{1,5})([LMNT])$/;
const K_CODE = /^K(\d{1,5})$/;

function payAdjustment(codeNumber: number): Pence {
  // HMRC pay adjustment: code number x 10, plus 9, in pounds.
  return (codeNumber * 10 + 9) * 100;
}

export function parseTaxCode(raw: string, defaultRegion: Region = 'rUK'): ParsedTaxCode {
  const input = raw.replace(/\s+/g, '').toUpperCase();
  if (input.length === 0) throw new TaxCodeError(raw, 'Enter a tax code, for example 1257L.');

  let rest = input;
  let nonCumulative = false;
  const suffix = rest.match(SUFFIX);
  // Guard against "X" being read as a suffix of a code that is only "X".
  if (suffix && rest.length > suffix[0].length) {
    nonCumulative = true;
    rest = rest.slice(0, -suffix[0].length);
  }

  let region: Region = defaultRegion;
  let regionFromPrefix = false;
  if (/^S(?=\d|K|BR|D\d|NT|0T)/.test(rest)) {
    region = 'scotland';
    regionFromPrefix = true;
    rest = rest.slice(1);
  } else if (/^C(?=\d|K|BR|D\d|NT|0T)/.test(rest)) {
    region = 'rUK';
    regionFromPrefix = true;
    rest = rest.slice(1);
  }

  const base: Omit<ParsedTaxCode, 'kind' | 'annualAllowance' | 'annualKAddition' | 'flatCode'> = {
    input,
    core: rest,
    region,
    regionFromPrefix,
    nonCumulative,
  };

  if (rest === 'NT') {
    return { ...base, kind: 'noTax', annualAllowance: 0, annualKAddition: 0, flatCode: null };
  }

  if (FLAT.test(rest)) {
    if (region === 'rUK' && (rest === 'D2' || rest === 'D3')) {
      throw new TaxCodeError(raw, `${rest} is only used in Scotland. Did you mean S${rest}?`);
    }
    return { ...base, kind: 'flat', annualAllowance: 0, annualKAddition: 0, flatCode: rest };
  }

  const kMatch = rest.match(K_CODE);
  if (kMatch) {
    const n = Number(kMatch[1]);
    return { ...base, kind: 'k', annualAllowance: 0, annualKAddition: payAdjustment(n), flatCode: null };
  }

  const aMatch = rest.match(ALLOWANCE);
  if (aMatch) {
    const n = Number(aMatch[1]);
    const allowance = n === 0 ? 0 : payAdjustment(n);
    return { ...base, kind: 'allowance', annualAllowance: allowance, annualKAddition: 0, flatCode: null };
  }

  throw new TaxCodeError(
    raw,
    `We couldn't read "${raw}" as a tax code. Codes usually look like 1257L, BR, D0, K475 or S1257L.`,
  );
}

/** True for the standard code with no prefix change and cumulative operation. */
export function isStandardCode(parsed: ParsedTaxCode, standardCode: string): boolean {
  return parsed.core === standardCode && !parsed.nonCumulative;
}
