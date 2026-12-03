// Where the front is: provinces next to the other side, and how far a province is from a
// side's territory. Used by the drone zone, concentration, intel and fatigue.
//
// The distance from a province to the other side's territory: 0 for a province that borders
// it (the front runs along the shared border, so the whole province is in contact). Further
// back it is estimated from the centres: the distance between them less the radii of both
// provinces (circles with the same area), at least 0, so a province one step behind the front
// is about the width of the province between them away, 10–30 km for a hromada.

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
 * looking up to two neighbours away. 0 if the side holds it or a neighbour; Infinity if none
 * is that close.
 */
export function distanceToSideKm10(state: GameState, id: string, side: Side): number {
  const p = state.provinces[id]!;
  if (p.owner === side) return 0;
  if (p.neighbors.some((n) => state.provinces[n.id]!.owner === side)) return 0;
  const own = radiusKm10(p);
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
        best = Math.min(best, Math.max(0, distanceKm10(p, q) - radiusKm10(q) - own));
      }
    ring = next;
  }
  return best;
}
