// Seeded, deterministic random numbers (sfc32). The state lives in GameState.rng so it is
// saved, loaded and replayed with the rest of the game. Integer arithmetic only.

import type { RngState } from './types';

/** Mixes a 32-bit seed into a full generator state (splitmix32 steps). */
export function seedRng(seed: number): RngState {
  let s = seed >>> 0;
  const next = (): number => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
  const state: RngState = [next(), next(), next(), next()];
  // Warm up so close seeds diverge.
  for (let i = 0; i < 12; i++) nextUint32(state);
  return state;
}

/** Next unsigned 32-bit integer. Mutates the state in place. */
export function nextUint32(st: RngState): number {
  let [a, b, c, d] = st;
  const t = (((a + b) >>> 0) + d) >>> 0;
  d = (d + 1) >>> 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) >>> 0;
  c = ((c << 21) | (c >>> 11)) >>> 0;
  c = (c + t) >>> 0;
  st[0] = a >>> 0;
  st[1] = b;
  st[2] = c;
  st[3] = d;
  return t;
}

/** Uniform integer in [0, n) without modulo bias. n must be 1..2^32. */
export function nextInt(st: RngState, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > 0x100000000) throw new RangeError(`nextInt: bad bound ${n}`);
  const limit = 0x100000000 - (0x100000000 % n);
  for (;;) {
    const x = nextUint32(st);
    if (x < limit) return x % n;
  }
}

/** Integer in [min, max], inclusive. */
export function nextRange(st: RngState, min: number, max: number): number {
  return min + nextInt(st, max - min + 1);
}

/** True with probability pct/100 (pct is an integer percent). */
export function chancePct(st: RngState, pct: number): boolean {
  return nextInt(st, 100) < pct;
}
