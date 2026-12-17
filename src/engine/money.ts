/**
 * Money helpers. All money in the engine is integer pence and all rates are
 * integer basis points (1bp = 0.01%), so no floating-point pounds are ever
 * stored. Each helper states its rounding rule explicitly.
 */

export type Pence = number;
export type BasisPoints = number;

const BP_DIVISOR = 10_000;

function assertInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer, got ${value}`);
  }
}

/** Converts pounds (as typed by a user, e.g. 412.5) to integer pence, rounding half away from zero. */
export function poundsToPence(pounds: number): Pence {
  if (!Number.isFinite(pounds)) throw new RangeError(`Invalid amount: ${pounds}`);
  // toFixed avoids binary artefacts such as 1.005 * 100 = 100.49999.
  const sign = pounds < 0 ? -1 : 1;
  const [whole, frac = ''] = Math.abs(pounds).toFixed(4).split('.');
  const pence = Number(whole) * 100 + Number(frac.slice(0, 2));
  const remainder = Number(frac.slice(2, 4));
  return sign * (pence + (remainder >= 50 ? 1 : 0));
}

export function penceToPounds(pence: Pence): number {
  return pence / 100;
}

/** Formats pence as a UK currency string, e.g. 119539 -> "£1,195.39". */
export function formatPence(pence: Pence, options: { decimals?: boolean } = {}): string {
  const decimals = options.decimals ?? true;
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(pence / 100);
}

/** amount x rate, rounded to the nearest penny, exact halves rounded down (HMRC NI exact-percentage convention). */
export function percentHalfDown(amount: Pence, rateBp: BasisPoints): Pence {
  assertInteger(amount, 'amount');
  assertInteger(rateBp, 'rateBp');
  const numerator = amount * rateBp;
  const whole = Math.floor(numerator / BP_DIVISOR);
  const remainder = numerator - whole * BP_DIVISOR;
  return remainder > BP_DIVISOR / 2 ? whole + 1 : whole;
}

/** amount x rate, rounded to the nearest penny, exact halves rounded up. */
export function percentHalfUp(amount: Pence, rateBp: BasisPoints): Pence {
  assertInteger(amount, 'amount');
  assertInteger(rateBp, 'rateBp');
  const numerator = amount * rateBp;
  const whole = Math.floor(numerator / BP_DIVISOR);
  const remainder = numerator - whole * BP_DIVISOR;
  return remainder >= BP_DIVISOR / 2 ? whole + 1 : whole;
}

/** amount x rate, rounded down to the penny (used for income tax). */
export function percentDown(amount: Pence, rateBp: BasisPoints): Pence {
  assertInteger(amount, 'amount');
  assertInteger(rateBp, 'rateBp');
  return Math.floor((amount * rateBp) / BP_DIVISOR);
}

/** Rounds pence down to whole pounds (HMRC student loan convention). */
export function floorToPound(pence: Pence): Pence {
  return Math.floor(pence / 100) * 100;
}

/** Integer division of pence into n parts, rounding down. */
export function divideDown(amount: Pence, parts: number): Pence {
  if (parts <= 0) throw new RangeError('parts must be positive');
  return Math.floor(amount / parts);
}

/** Integer division of pence into n parts, rounding up. */
export function divideUp(amount: Pence, parts: number): Pence {
  if (parts <= 0) throw new RangeError('parts must be positive');
  return Math.ceil(amount / parts);
}

/** Multiplies pence by a (possibly fractional) count and rounds to the nearest penny. */
export function multiplyRound(amount: Pence, factor: number): Pence {
  return Math.round(amount * factor);
}

export function clampToZero(value: Pence): Pence {
  return value < 0 ? 0 : value;
}

/** Earnings falling between lower (exclusive) and upper (inclusive) thresholds. */
export function slice(amount: Pence, lower: Pence, upper: Pence | null): Pence {
  const top = upper === null ? amount : Math.min(amount, upper);
  return clampToZero(top - lower);
}
