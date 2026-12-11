/** Monetary values are integer pence. No floating-point pounds are used internally. */
export type Pence = number;

export function poundsToPence(value: number): Pence {
  if (!Number.isFinite(value)) throw new RangeError("Amount must be finite");
  return Math.round(value * 100);
}

export function penceToPounds(value: Pence): number {
  assertPence(value);
  return value / 100;
}

export function assertPence(value: number): asserts value is Pence {
  if (!Number.isSafeInteger(value)) throw new RangeError("Money must be a safe integer number of pence");
}

export function roundPence(value: number): Pence {
  if (!Number.isFinite(value)) throw new RangeError("Amount must be finite");
  return Math.round(value);
}

export function percentageOf(amount: Pence, percentage: number): Pence {
  assertPence(amount);
  if (!Number.isFinite(percentage) || percentage < 0) throw new RangeError("Percentage must be non-negative");
  return roundPence(amount * percentage / 100);
}
