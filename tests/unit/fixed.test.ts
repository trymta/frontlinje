import { describe, expect, it } from 'vitest';
import { clamp, divRound, fx, mulFx, ONE, pctOf } from '../../src/sim/fixed';

describe('fixed point', () => {
  it('rounds half away from zero', () => {
    expect(divRound(5, 2)).toBe(3);
    expect(divRound(-5, 2)).toBe(-3);
    expect(divRound(4, 3)).toBe(1);
    expect(divRound(-4, 3)).toBe(-1);
    expect(divRound(7, -2)).toBe(-4);
    expect(() => divRound(1, 0)).toThrow();
  });

  it('multiplies fractions', () => {
    expect(mulFx(ONE / 2, ONE / 2)).toBe(ONE / 4);
    expect(fx(1, 3)).toBe(3333);
    expect(pctOf(1470, 45)).toBe(662);
    expect(clamp(120, 0, 100)).toBe(100);
  });
});
