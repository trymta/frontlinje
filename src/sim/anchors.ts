// Anchor points inside provinces (docs/kamp.md, sections 2 and 11). They come from map.json and
// never change during a game, so they stay out of GameState like the province polygons: a
// registry filled when the game state is built (createGameState) answers lookups by id.
//
// Anchor ids are strings:
//   f:<neighbour id>:<i>  front place towards a neighbour
//   r:<i> rear place, a:<i> artillery place, t:<i> town, j:<i> junction or bridge, s:<i> strongpoint

import type { ProvinceAnchors } from './mapTypes';
import type { ProvinceStatic } from './types';

const registry = new Map<string, ProvinceAnchors>();

export type AnchorKind = 'front' | 'rear' | 'artillery' | 'town' | 'junction' | 'strongpoint';

/** Store the anchors of the provinces that have them; make simple ones for those that do not. */
export function registerAnchors(provinces: readonly (Pick<ProvinceStatic, 'id' | 'center' | 'neighbors'> & { anchors?: ProvinceAnchors })[]): void {
  const centres = new Map(provinces.map((p) => [p.id, p.center]));
  for (const p of provinces) registry.set(p.id, p.anchors ?? fallbackAnchors(p, centres));
}

/**
 * Anchors for a province without any in the map data: one front place a third of the way to each
 * neighbour's centre, and the centre for everything else. Integer maths only.
 */
function fallbackAnchors(p: Pick<ProvinceStatic, 'center' | 'neighbors'>, centres: Map<string, [number, number]>): ProvinceAnchors {
  const [cx, cy] = p.center;
  const front: Record<string, [number, number][]> = {};
  for (const n of p.neighbors) {
    const c = centres.get(n.id);
    if (c) front[n.id] = [[cx + Math.trunc((c[0] - cx) / 3), cy + Math.trunc((c[1] - cy) / 3)]];
  }
  return { front, rear: [[cx, cy]], artillery: [[cx, cy]], towns: [{ x: cx, y: cy, name: '' }], junctions: [], strongpoints: [] };
}

export function anchorsOf(provinceId: string): ProvinceAnchors | undefined {
  return registry.get(provinceId);
}

/** Position of an anchor in map units, or undefined if the province has no such anchor. */
export function anchorPos(provinceId: string, anchorId: string): [number, number] | undefined {
  const a = registry.get(provinceId);
  if (!a) return undefined;
  const parts = anchorId.split(':');
  const i = Number(parts[parts.length - 1]);
  if (!Number.isInteger(i) || i < 0) return undefined;
  switch (parts[0]) {
    case 'f': {
      if (parts.length !== 3) return undefined;
      const p = a.front[parts[1]!]?.[i];
      return p ? [p[0], p[1]] : undefined;
    }
    case 'r':
      return a.rear[i] ? [a.rear[i]![0], a.rear[i]![1]] : undefined;
    case 'a':
      return a.artillery[i] ? [a.artillery[i]![0], a.artillery[i]![1]] : undefined;
    case 't':
      return a.towns[i] ? [a.towns[i]!.x, a.towns[i]!.y] : undefined;
    case 'j':
      return a.junctions[i] ? [a.junctions[i]!.x, a.junctions[i]!.y] : undefined;
    case 's':
      return a.strongpoints[i] ? [a.strongpoints[i]!.x, a.strongpoints[i]!.y] : undefined;
    default:
      return undefined;
  }
}

export function anchorExists(provinceId: string, anchorId: string): boolean {
  return anchorPos(provinceId, anchorId) !== undefined;
}

export function anchorKind(anchorId: string): AnchorKind | undefined {
  const k = anchorId.split(':')[0];
  return k === 'f' ? 'front' : k === 'r' ? 'rear' : k === 'a' ? 'artillery' : k === 't' ? 'town' : k === 'j' ? 'junction' : k === 's' ? 'strongpoint' : undefined;
}

/** Front place ids towards a neighbour, middle first (so a few battalions stand in the centre of the sector). */
export function frontAnchors(provinceId: string, neighbourId: string): string[] {
  const n = registry.get(provinceId)?.front[neighbourId]?.length ?? 0;
  return middleFirst(n).map((i) => `f:${neighbourId}:${i}`);
}

export function rearAnchors(provinceId: string): string[] {
  return (registry.get(provinceId)?.rear ?? []).map((_, i) => `r:${i}`);
}

export function artilleryAnchors(provinceId: string): string[] {
  return (registry.get(provinceId)?.artillery ?? []).map((_, i) => `a:${i}`);
}

export function townAnchors(provinceId: string): string[] {
  return (registry.get(provinceId)?.towns ?? []).map((_, i) => `t:${i}`);
}

export function strongpointAnchors(provinceId: string): string[] {
  return (registry.get(provinceId)?.strongpoints ?? []).map((_, i) => `s:${i}`);
}

/** Every anchor id in a province. */
export function allAnchors(provinceId: string): string[] {
  const a = registry.get(provinceId);
  if (!a) return [];
  const out: string[] = [];
  for (const n of Object.keys(a.front).sort()) a.front[n]!.forEach((_, i) => out.push(`f:${n}:${i}`));
  a.rear.forEach((_, i) => out.push(`r:${i}`));
  a.artillery.forEach((_, i) => out.push(`a:${i}`));
  a.towns.forEach((_, i) => out.push(`t:${i}`));
  a.junctions.forEach((_, i) => out.push(`j:${i}`));
  a.strongpoints.forEach((_, i) => out.push(`s:${i}`));
  return out;
}

/** 0..n-1 ordered from the middle outwards: 5 → [2, 1, 3, 0, 4]. */
export function middleFirst(n: number): number[] {
  const out: number[] = [];
  const mid = (n - 1) >> 1;
  for (let k = 0; out.length < n; k++) {
    if (mid - k >= 0 && k > 0) out.push(mid - k);
    else if (k === 0) out.push(mid);
    if (k > 0 && mid + k < n) out.push(mid + k);
  }
  return out.slice(0, n);
}
