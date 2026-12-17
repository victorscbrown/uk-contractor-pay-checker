import { describe, expect, it } from 'vitest';
import { parseTaxCode, TaxCodeError } from '../src/engine/taxCode';

describe('parseTaxCode', () => {
  it('reads the standard code with the HMRC pay adjustment (x10 + 9)', () => {
    const c = parseTaxCode('1257L');
    expect(c.kind).toBe('allowance');
    expect(c.annualAllowance).toBe(1_257_900);
    expect(c.region).toBe('rUK');
    expect(c.nonCumulative).toBe(false);
  });

  it('normalises case and spaces and reads emergency suffixes', () => {
    const c = parseTaxCode(' 1257l w1 ');
    expect(c.input).toBe('1257LW1');
    expect(c.core).toBe('1257L');
    expect(c.nonCumulative).toBe(true);
    expect(parseTaxCode('1257L M1').nonCumulative).toBe(true);
    expect(parseTaxCode('1257L X').nonCumulative).toBe(true);
  });

  it('reads S and C prefixes', () => {
    expect(parseTaxCode('S1257L').region).toBe('scotland');
    expect(parseTaxCode('S1257L').regionFromPrefix).toBe(true);
    expect(parseTaxCode('C1257L').region).toBe('rUK');
    expect(parseTaxCode('1257L', 'scotland').region).toBe('scotland');
  });

  it('reads K codes', () => {
    const c = parseTaxCode('K475');
    expect(c.kind).toBe('k');
    expect(c.annualKAddition).toBe(475_900);
  });

  it('reads flat-rate and no-tax codes', () => {
    expect(parseTaxCode('BR').flatCode).toBe('BR');
    expect(parseTaxCode('D0').flatCode).toBe('D0');
    expect(parseTaxCode('SD2').region).toBe('scotland');
    expect(parseTaxCode('NT').kind).toBe('noTax');
    expect(parseTaxCode('0T').annualAllowance).toBe(0);
  });

  it('rejects codes it cannot read rather than guessing', () => {
    expect(() => parseTaxCode('')).toThrow(TaxCodeError);
    expect(() => parseTaxCode('HELLO')).toThrow(TaxCodeError);
    expect(() => parseTaxCode('D2')).toThrow(/only used in Scotland/);
  });
});
