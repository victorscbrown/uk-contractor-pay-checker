import { describe, expect, it } from 'vitest';
import {
  floorToPound,
  formatPence,
  percentDown,
  percentHalfDown,
  percentHalfUp,
  poundsToPence,
  slice,
} from '../src/engine/money';

describe('poundsToPence', () => {
  it('converts typed amounts without floating-point drift', () => {
    expect(poundsToPence(412.5)).toBe(41250);
    expect(poundsToPence(1.005)).toBe(101);
    expect(poundsToPence(0.1 + 0.2)).toBe(30);
    expect(poundsToPence(29.75)).toBe(2975);
  });
});

describe('percentage rounding rules', () => {
  it('rounds exact halves down for NI-style rounding', () => {
    expect(percentHalfDown(5, 5000)).toBe(2);
    expect(percentHalfDown(7, 5000)).toBe(3);
  });
  it('rounds exact halves up where stated', () => {
    expect(percentHalfUp(5, 5000)).toBe(3);
  });
  it('rounds income tax down to the penny', () => {
    expect(percentDown(999, 2000)).toBe(199);
  });
  it('rounds student loan deductions down to the pound', () => {
    expect(floorToPound(3914)).toBe(3900);
  });
});

describe('slice', () => {
  it('returns earnings between two thresholds', () => {
    expect(slice(100_000, 24_200, 96_700)).toBe(72_500);
    expect(slice(20_000, 24_200, 96_700)).toBe(0);
    expect(slice(100_000, 96_700, null)).toBe(3_300);
  });
});

describe('formatPence', () => {
  it('formats as UK currency', () => {
    expect(formatPence(119_548)).toBe('£1,195.48');
    expect(formatPence(119_548, { decimals: false })).toBe('£1,195');
  });
});
