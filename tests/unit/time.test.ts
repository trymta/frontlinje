import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { civilFromDays, dateAtTick, daysFromCivil, formatIsoDate, parseIsoDate } from '../../src/sim/time';

describe('game calendar', () => {
  it('1 tick = 1 hour', () => {
    expect(formatIsoDate(dateAtTick('2022-02-24T04:00', 0))).toBe('2022-02-24T04:00');
    expect(formatIsoDate(dateAtTick('2022-02-24T04:00', 1))).toBe('2022-02-24T05:00');
    expect(formatIsoDate(dateAtTick('2022-02-24T04:00', 20))).toBe('2022-02-25T00:00');
  });

  it('handles month ends and leap years', () => {
    expect(formatIsoDate(dateAtTick('2024-02-28T00:00', 24))).toBe('2024-02-29T00:00');
    expect(formatIsoDate(dateAtTick('2023-02-28T00:00', 24))).toBe('2023-03-01T00:00');
    expect(formatIsoDate(dateAtTick('2022-12-31T23:00', 1))).toBe('2023-01-01T00:00');
    // A two-year campaign: 2022-02-24 + 730 days.
    expect(formatIsoDate(dateAtTick('2022-02-24T04:00', 730 * 24))).toBe('2024-02-24T04:00');
  });

  it('agrees with the reference calendar for any day (property)', () => {
    fc.assert(
      fc.property(fc.integer({ min: -50_000, max: 100_000 }), (days) => {
        const d = civilFromDays(days);
        const ref = new Date(days * 86_400_000);
        return (
          d.year === ref.getUTCFullYear() &&
          d.month === ref.getUTCMonth() + 1 &&
          d.day === ref.getUTCDate() &&
          daysFromCivil(d.year, d.month, d.day) === days
        );
      }),
    );
  });

  it('parses and rejects dates', () => {
    expect(parseIsoDate('2021-11-01')).toEqual({ year: 2021, month: 11, day: 1, hour: 0, minute: 0 });
    expect(() => parseIsoDate('24.02.2022')).toThrow();
  });
});
