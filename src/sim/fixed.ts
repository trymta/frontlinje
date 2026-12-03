// Fixed-point helpers for values that affect the game. Everything is an integer.
// Percent values use 0–100, fractions use a scale of ONE = 10 000 (basis points).

export const ONE = 10_000;

/** Integer division rounded half away from zero, identical on every platform. */
export function divRound(a: number, b: number): number {
  if (b === 0) throw new RangeError('divRound: division by zero');
  const q = Math.trunc(a / b);
  const r = a - q * b;
  if (2 * Math.abs(r) >= Math.abs(b)) return q + (Math.sign(a) * Math.sign(b) || 1);
  return q;
}

/** a * b / ONE for fixed-point fractions. */
export function mulFx(a: number, b: number): number {
  return divRound(a * b, ONE);
}

/** Fraction num/den as fixed point. */
export function fx(num: number, den: number): number {
  return divRound(num * ONE, den);
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/** Percent (0–100) of a value, rounded. */
export function pctOf(value: number, pct: number): number {
  return divRound(value * pct, 100);
}

/** Floor of the square root of a non-negative integer, by integer Newton steps (no floating-point roots in src/sim). */
export function isqrt(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`isqrt: bad input ${n}`);
  if (n < 2) return n;
  // Start above the root: 2^ceil(bits/2).
  let x = 1;
  while (x * x <= n) x *= 2;
  for (;;) {
    const y = Math.floor((x + Math.floor(n / x)) / 2);
    if (y >= x) return x;
    x = y;
  }
}
