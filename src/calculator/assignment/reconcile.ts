import { assertPence, percentageOf, type Pence } from "../money";
import type { AssignmentCostInput, AssignmentReconciliation } from "./types";

function employerNi(gross: Pence, threshold: Pence, rate: number): Pence {
  return percentageOf(Math.max(0, gross - threshold), rate);
}

function employerPension(gross: Pence, input: AssignmentCostInput): Pence {
  const band = input.employerPensionQualifyingEarnings;
  const pensionable = band ? Math.max(0, Math.min(gross, band.upper) - band.lower) : gross;
  return percentageOf(pensionable, input.employerPensionRate ?? 0);
}

function totalCosts(gross: Pence, input: AssignmentCostInput): number {
  const ni = employerNi(gross, input.employerNiThreshold, input.employerNiRate);
  const levy = percentageOf(gross, input.apprenticeshipLevyRate ?? 0);
  const pension = employerPension(gross, input);
  return gross + ni + levy + pension;
}

/**
 * Solves assignment income = umbrella margin + gross employment pay
 * + employer-side costs. Binary search operates in integer pence.
 */
export function reconcileAssignment(input: AssignmentCostInput): AssignmentReconciliation {
  for (const [name, value] of Object.entries({
    assignmentIncome: input.assignmentIncome,
    umbrellaMargin: input.umbrellaMargin,
    employerNiThreshold: input.employerNiThreshold
  })) {
    assertPence(value);
    if (value < 0) throw new RangeError(name + " cannot be negative");
  }
  for (const [name, rate] of Object.entries({
    employerNiRate: input.employerNiRate,
    apprenticeshipLevyRate: input.apprenticeshipLevyRate ?? 0,
    employerPensionRate: input.employerPensionRate ?? 0
  })) {
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new RangeError(name + " must be between 0 and 100");
  }

  const band = input.employerPensionQualifyingEarnings;
  if (band) {
    assertPence(band.lower);
    assertPence(band.upper);
    if (band.lower < 0 || band.upper < band.lower) throw new RangeError("Invalid employer pension qualifying earnings band");
  }

  if (input.umbrellaMargin > input.assignmentIncome) {
    throw new RangeError("Umbrella margin cannot exceed assignment income");
  }
  const available = input.assignmentIncome - input.umbrellaMargin;
  let low = 0;
  let high = available;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (totalCosts(mid, input) <= available) low = mid;
    else high = mid - 1;
  }

  const gross = low;
  const ni = employerNi(gross, input.employerNiThreshold, input.employerNiRate);
  const levy = percentageOf(gross, input.apprenticeshipLevyRate ?? 0);
  const pension = employerPension(gross, input);
  const used = gross + ni + levy + pension + input.umbrellaMargin;
  return {
    assignmentIncome: input.assignmentIncome,
    umbrellaMargin: input.umbrellaMargin,
    employerNationalInsurance: ni,
    apprenticeshipLevy: levy,
    employerPensionCost: pension,
    grossEmploymentPay: gross,
    unallocatedBalance: input.assignmentIncome - used
  };
}
