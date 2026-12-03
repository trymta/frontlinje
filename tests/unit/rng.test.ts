import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { chancePct, nextInt, nextRange, nextUint32, seedRng } from '../../src/sim/rng';

describe('seeded RNG', () => {
  it('gives the same sequence for the same seed', () => {
    const a = seedRng(42);
    const b = seedRng(42);
    const sa = Array.from({ length: 50 }, () => nextUint32(a));
    const sb = Array.from({ length: 50 }, () => nextUint32(b));
    expect(sa).toEqual(sb);
  });

  it('gives different sequences for neighbouring seeds', () => {
    const a = seedRng(1);
    const b = seedRng(2);
    expect(Array.from({ length: 5 }, () => nextUint32(a))).not.toEqual(Array.from({ length: 5 }, () => nextUint32(b)));
  });

  it('is pinned to a known sequence (changing the generator breaks saves and replays)', () => {
    const s = seedRng(20220224);
    expect(Array.from({ length: 4 }, () => nextUint32(s))).toMatchInlineSnapshot(`
      [
        3092678394,
        2885842970,
        2536446281,
        1530992435,
      ]
    `);
  });

  it('state is plain integers and survives JSON', () => {
    const s = seedRng(7);
    nextUint32(s);
    const copy = JSON.parse(JSON.stringify(s));
    expect(nextUint32(copy)).toBe(nextUint32(s));
    s.forEach((v) => expect(Number.isInteger(v) && v >= 0 && v < 2 ** 32).toBe(true));
  });

  it('nextInt stays in range', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 ** 31 }), fc.integer({ min: 1, max: 1_000_000 }), (seed, n) => {
        const s = seedRng(seed);
        for (let i = 0; i < 20; i++) {
          const v = nextInt(s, n);
          if (v < 0 || v >= n || !Number.isInteger(v)) return false;
        }
        return true;
      }),
    );
  });

  it('nextRange is inclusive and chancePct is roughly fair', () => {
    const s = seedRng(3);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(nextRange(s, 1, 6));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    let hits = 0;
    for (let i = 0; i < 10_000; i++) if (chancePct(s, 30)) hits++;
    expect(hits).toBeGreaterThan(2_800);
    expect(hits).toBeLessThan(3_200);
  });

  it('rejects bad bounds', () => {
    expect(() => nextInt(seedRng(1), 0)).toThrow();
    expect(() => nextInt(seedRng(1), 1.5)).toThrow();
  });
});
