// Where the front is: provinces next to the other side, and how far a province is from a
// side's territory. Used by the drone zone, concentration, intel and fatigue.
//
// The distance from a province to the other side's territory is estimated from the centres:
// distance between the centres less the radius of the other province (a circle with the
// same area), at least 0. Two neighbours share a border, so a front province is usually a few
// km from the front, and one province further back is 20–40 km away.

import { distanceKm10 } from './movement';
import { isqrt } from './fixed';
import type { GameState, Province, Side } from './types';

/** Radius of a circle with the province's area, in tenths of a km. */
export function radiusKm10(p: Pick<Province, 'areaKm2'>): number {
  // r = sqrt(area / pi); area in km², r in tenths of a km: sqrt(area × 100 × 10 000 / 31 416).
  return isqrt(Math.floor((Math.floor(p.areaKm2) * 1_000_000) / 31_416));
}

/** Whether the province borders a province the other side holds. */
export function isFrontProvince(state: GameState, id: string): boolean {
  const p = state.provinces[id]!;
  return p.neighbors.some((n) => state.provinces[n.id]!.owner !== p.owner);
}

/**
 * Estimated distance in tenths of a km from a province to the nearest province `side` holds,
 * looking up to two neighbours away. 0 if the side holds it; Infinity if none is that close.
 */
export function distanceToSideKm10(state: GameState, id: string, side: Side): number {
  const p = state.provinces[id]!;
  if (p.owner === side) return 0;
  let best = Infinity;
  const seen = new Set<string>([id]);
  let ring = [id];
  for (let hop = 0; hop < 2; hop++) {
    const next: string[] = [];
    for (const r of ring)
      for (const n of state.provinces[r]!.neighbors) {
        if (seen.has(n.id)) continue;
        seen.add(n.id);
        next.push(n.id);
        const q = state.provinces[n.id]!;
        if (q.owner !== side) continue;
        best = Math.min(best, Math.max(0, distanceKm10(p, q) - radiusKm10(q)));
      }
    ring = next;
  }
  return best;
}
