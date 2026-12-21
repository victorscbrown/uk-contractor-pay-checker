import { describe, expect, it } from "vitest";
import { checkQuote } from "../src/calculator/quote-check";

// HMRC's example payslips ("Check your payslip is correct if you work through an umbrella
// company", GOV.UK): a correct week of £783.09 gross and £605.03 net, and an avoidance
// week of £506.30 gross and £416.91 net plus £204.29 paid outside the payslip.
const correct = { estimatedGross: 78_309, estimatedNet: 60_503, weeksInPeriod: 1 };

describe("umbrella quote check", () => {
  it("reports a match when the quote equals the estimate", () => {
    const check = checkQuote({ ...correct, quotedGross: 78_309, quotedNet: 60_503 });
    expect(check.gross?.band).toBe("matches");
    expect(check.net?.band).toBe("matches");
    expect(check.splitPayPattern).toBe(false);
  });

  it("flags HMRC's avoidance example: much lower gross with take-home not lower", () => {
    const check = checkQuote({ ...correct, quotedGross: 50_630, quotedNet: 41_691 + 20_429 });
    expect(check.gross?.band).toBe("much-lower");
    expect(check.gross?.share).toBeCloseTo(-0.3535, 3);
    expect(check.net?.band).toBe("higher");
    expect(check.splitPayPattern).toBe(true);
  });

  it("still flags the low gross when only the payslip take-home is entered", () => {
    const check = checkQuote({ ...correct, quotedGross: 50_630, quotedNet: 41_691 });
    expect(check.gross?.band).toBe("much-lower");
    expect(check.net?.band).toBe("much-lower");
    expect(check.splitPayPattern).toBe(false);
  });

  it("allows rounding and pay-date differences of £5 a week or 1% of gross", () => {
    const monthly = { estimatedGross: 926_332, estimatedNet: 610_613, weeksInPeriod: 52 / 12 };
    // 1% of £9,263.32 is £92.63, more than £5 x 4.33 weeks.
    expect(checkQuote({ ...monthly, quotedGross: 926_332 - 9_263 }).gross?.band).toBe("matches");
    expect(checkQuote({ ...monthly, quotedGross: 926_332 - 9_300 }).gross?.band).toBe("lower");
    // On a small weekly pay the £5 allowance is larger than 1%.
    expect(checkQuote({ estimatedGross: 30_000, estimatedNet: 25_000, weeksInPeriod: 1, quotedGross: 29_550 }).gross?.band).toBe("matches");
    expect(checkQuote({ estimatedGross: 30_000, estimatedNet: 25_000, weeksInPeriod: 1, quotedGross: 29_499 }).gross?.band).toBe("lower");
  });

  it("separates small and large differences in take-home at 10%", () => {
    expect(checkQuote({ ...correct, quotedNet: 60_503 + 3_000 }).net?.band).toBe("higher");
    expect(checkQuote({ ...correct, quotedNet: 67_000 }).net?.band).toBe("much-higher");
    expect(checkQuote({ ...correct, quotedNet: 58_000 }).net?.band).toBe("lower");
    expect(checkQuote({ ...correct, quotedNet: 53_000 }).net?.band).toBe("much-lower");
  });

  it("separates small and large differences in gross pay at 5%", () => {
    expect(checkQuote({ ...correct, quotedGross: 76_000 }).gross?.band).toBe("lower");
    expect(checkQuote({ ...correct, quotedGross: 74_000 }).gross?.band).toBe("much-lower");
    expect(checkQuote({ ...correct, quotedGross: 80_000 }).gross?.band).toBe("higher");
    expect(checkQuote({ ...correct, quotedGross: 83_000 }).gross?.band).toBe("much-higher");
  });

  it("ignores empty, zero or invalid quotes", () => {
    const check = checkQuote({ ...correct, quotedGross: null, quotedNet: Number.NaN });
    expect(check).toEqual({ gross: null, net: null, splitPayPattern: false });
    expect(checkQuote({ ...correct, quotedGross: 0 }).gross).toBeNull();
  });
});
