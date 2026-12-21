import type { Pence } from "./money";

export type QuoteBand = "matches" | "higher" | "much-higher" | "lower" | "much-lower";

export interface FigureCheck {
  band: QuoteBand;
  /** Quoted minus estimated, in pence: negative when the quote is lower. */
  difference: Pence;
  /** difference as a share of the estimate (−0.05 is 5% lower). */
  share: number;
}

export interface QuoteCheckInput {
  estimatedGross: Pence;
  estimatedNet: Pence;
  quotedGross?: Pence | null;
  quotedNet?: Pence | null;
  /** Weeks in the pay period, so the £5-a-week rounding allowance scales with it. */
  weeksInPeriod: number;
}

export interface QuoteCheck {
  gross: FigureCheck | null;
  net: FigureCheck | null;
  /**
   * Gross pay much lower than expected while take-home is not lower: the pattern of
   * HMRC's disguised remuneration example, where part of the pay is paid outside PAYE.
   */
  splitPayPattern: boolean;
}

/**
 * Allowances before a difference is reported. Gross pay depends only on the day rate and
 * the umbrella's costs, so it gets the tighter allowance; take-home also moves with
 * tax code, pension and student loan details.
 */
export const QUOTE_TOLERANCES = {
  gross: { matchShare: 0.01, muchShare: 0.05 },
  net: { matchShare: 0.02, muchShare: 0.1 },
  /** Rounding and pay-date allowance, in pence per week. */
  perWeekAllowance: 500
} as const;

function compare(estimate: Pence, quoted: Pence, matchShare: number, muchShare: number, allowance: Pence): FigureCheck {
  const difference = quoted - estimate;
  const share = estimate > 0 ? difference / estimate : 0;
  const tolerance = Math.max(Math.round(estimate * matchShare), allowance);
  let band: QuoteBand;
  if (Math.abs(difference) <= tolerance) band = "matches";
  else if (difference > 0) band = share > muchShare ? "much-higher" : "higher";
  else band = -share > muchShare ? "much-lower" : "lower";
  return { band, difference, share };
}

export function checkQuote(input: QuoteCheckInput): QuoteCheck {
  const allowance = Math.round(QUOTE_TOLERANCES.perWeekAllowance * input.weeksInPeriod);
  const valid = (value: Pence | null | undefined): value is Pence => typeof value === "number" && Number.isFinite(value) && value > 0;
  const gross = valid(input.quotedGross)
    ? compare(input.estimatedGross, input.quotedGross, QUOTE_TOLERANCES.gross.matchShare, QUOTE_TOLERANCES.gross.muchShare, allowance)
    : null;
  const net = valid(input.quotedNet)
    ? compare(input.estimatedNet, input.quotedNet, QUOTE_TOLERANCES.net.matchShare, QUOTE_TOLERANCES.net.muchShare, allowance)
    : null;
  const splitPayPattern = gross?.band === "much-lower" && net !== null && net.band !== "lower" && net.band !== "much-lower";
  return { gross, net, splitPayPattern };
}
