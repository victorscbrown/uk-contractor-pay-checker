import { describe, expect, it } from 'vitest';
import { annualIncomeTax, periodIncomeTaxNonCumulative } from '../src/engine/incomeTax';
import { getRates } from '../src/engine/rates';
import { parseTaxCode } from '../src/engine/taxCode';

const rates = getRates('2026-27');
const tax = (pounds: number, code = '1257L', region: 'rUK' | 'scotland' = 'rUK') =>
  annualIncomeTax(pounds * 100, parseTaxCode(code, region), rates);

// Expected values worked by hand from the 2026/27 HMRC tables.
describe('annual income tax, England, Wales and NI', () => {
  it('charges nothing within the allowance', () => {
    expect(tax(12_000).tax).toBe(0);
  });

  it('basic rate up to the higher-rate threshold', () => {
    // 50,270 - 12,579 = 37,691 x 20% = 7,538.20
    expect(tax(50_270).tax).toBe(753_820);
  });

  it('no taper at exactly £100,000', () => {
    // taxable 87,421: 37,700 x 20% = 7,540 + 49,721 x 40% = 19,888.40
    const r = tax(100_000);
    expect(r.tax).toBe(2_742_840);
    expect(r.taperApplied).toBe(false);
  });

  it('tapers the allowance by £1 for every £2 over £100,000', () => {
    // allowance 12,579 - 5,000 = 7,579; taxable 102,421: 7,540 + 64,721 x 40% = 25,888.40
    const r = tax(110_000);
    expect(r.tax).toBe(3_342_840);
    expect(r.taperApplied).toBe(true);
  });

  it('removes the allowance entirely and charges 45% above £125,140', () => {
    // 7,540 + 87,440 x 40% = 34,976 + 4,860 x 45% = 2,187
    expect(tax(130_000).tax).toBe(4_470_300);
  });

  it('does not taper a non-standard code', () => {
    expect(tax(110_000, '1100L').taperApplied).toBe(false);
  });
});

describe('annual income tax, Scotland', () => {
  it('applies all six Scottish bands', () => {
    // taxable 37,421: 3,967 x 19% + 12,989 x 20% + 14,136 x 21% + 6,329 x 42%
    expect(tax(50_000, 'S1257L').tax).toBe(897_827);
    expect(tax(50_000, '1257L', 'scotland').tax).toBe(897_827);
  });

  it('uses Scottish flat rates for D codes', () => {
    expect(tax(30_000, 'SD0').tax).toBe(630_000); // 21%
    expect(tax(30_000, 'SD3').tax).toBe(1_440_000); // 48%
  });
});

describe('flat-rate, no-tax and K codes', () => {
  it('BR charges 20% on everything', () => {
    expect(tax(30_000, 'BR').tax).toBe(600_000);
  });
  it('D1 charges 45% on everything', () => {
    expect(tax(10_000, 'D1').tax).toBe(450_000);
  });
  it('NT charges nothing', () => {
    expect(tax(80_000, 'NT').tax).toBe(0);
  });
  it('K codes add to taxable pay', () => {
    // 20,000 + 1,009 = 21,009 x 20%
    expect(tax(20_000, 'K100').tax).toBe(420_180);
  });
  it('K codes are capped at 50% of pay', () => {
    const r = tax(10_000, 'K5000');
    expect(r.tax).toBe(500_000);
    expect(r.kLimitApplied).toBe(true);
  });
});

describe('non-cumulative (week 1) tax', () => {
  it('divides the allowance and bands by 52', () => {
    // free pay 12,579 / 52 = 241.91 (rounded up); basic band 725; taxable 758.09
    // 725 x 20% = 145.00 + 33.09 x 40% = 13.23
    const r = periodIncomeTaxNonCumulative(100_000, parseTaxCode('1257L W1'), rates, 52);
    expect(r.tax).toBe(15_823);
  });
});
