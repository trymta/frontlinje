// Anchor positions from map.json for the renderer: the same ids the simulation uses
// (see src/sim/anchors.ts). Pure, no Three.js.

import type { MapProvince } from '../sim/mapTypes';

/** Position of an anchor in a province, or the province centre for a missing or null anchor. */
export function anchorPosition(p: Pick<MapProvince, 'center' | 'anchors'>, anchor: string | null): [number, number] {
  const a = p.anchors;
  if (!anchor || !a) return [p.center[0], p.center[1]];
  const parts = anchor.split(':');
  const k = Number(parts[parts.length - 1]);
  let pt: readonly [number, number] | undefined;
  switch (parts[0]) {
    case 'f':
      pt = a.front[parts[1]!]?.[k];
      break;
    case 'r':
      pt = a.rear[k];
      break;
    case 'a':
      pt = a.artillery[k];
      break;
    case 't':
      pt = a.towns[k] ? [a.towns[k]!.x, a.towns[k]!.y] : undefined;
      break;
    case 'j':
      pt = a.junctions[k] ? [a.junctions[k]!.x, a.junctions[k]!.y] : undefined;
      break;
    case 's':
      pt = a.strongpoints[k] ? [a.strongpoints[k]!.x, a.strongpoints[k]!.y] : undefined;
      break;
  }
  return pt ? [pt[0], pt[1]] : [p.center[0], p.center[1]];
}

/** Every anchor of a province with its id and position (for dragging a battalion). */
export function listAnchors(p: Pick<MapProvince, 'anchors'>): { id: string; x: number; y: number; kind: string }[] {
  const a = p.anchors;
  if (!a) return [];
  const out: { id: string; x: number; y: number; kind: string }[] = [];
  for (const n of Object.keys(a.front).sort()) a.front[n]!.forEach((q, i) => out.push({ id: `f:${n}:${i}`, x: q[0], y: q[1], kind: 'front' }));
  a.rear.forEach((q, i) => out.push({ id: `r:${i}`, x: q[0], y: q[1], kind: 'rear' }));
  a.artillery.forEach((q, i) => out.push({ id: `a:${i}`, x: q[0], y: q[1], kind: 'artillery' }));
  a.towns.forEach((q, i) => out.push({ id: `t:${i}`, x: q.x, y: q.y, kind: 'town' }));
  a.strongpoints.forEach((q, i) => out.push({ id: `s:${i}`, x: q.x, y: q.y, kind: 'strongpoint' }));
  return out;
}
