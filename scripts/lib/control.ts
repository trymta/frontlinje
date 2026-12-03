// Shared geometry for front lines and start control: used by build-front, build-scenarios
// and validate-data (K04, K05).

import polygonClipping, { type MultiPolygon as PcMulti, type Polygon as PcPoly } from 'polygon-clipping';
import type { MapData, MapProvince } from '../../src/sim/mapTypes';
import type { ProvinceControl } from '../../src/sim/scenario';
import { projectQ, type LonLat, type XY } from './geo';

export interface FrontGeoJson {
  type: 'FeatureCollection';
  properties?: Record<string, unknown>;
  features: {
    type: 'Feature';
    properties: { kind: 'frontline' | 'ru_side' | 'pocket'; [k: string]: unknown };
    geometry: { type: 'LineString'; coordinates: LonLat[] } | { type: 'Polygon'; coordinates: LonLat[][] };
  }[];
}

/** Oblasts that are Russian-held in every scenario (docs/data.md). */
export const ALWAYS_RU_OBLASTS = ['crimea', 'sevastopol'];

export function provincePolys(p: MapProvince): PcMulti {
  return p.polygons.map((poly) =>
    poly.map((ring) => {
      const pts: [number, number][] = [];
      for (let i = 0; i < ring.length; i += 2) pts.push([ring[i]!, ring[i + 1]!]);
      pts.push(pts[0]!);
      return pts;
    }),
  );
}

export function multiArea(m: PcMulti): number {
  let a = 0;
  for (const poly of m)
    poly.forEach((ring, i) => {
      let s = 0;
      for (let j = 0; j + 1 < ring.length; j++) s += ring[j]![0] * ring[j + 1]![1] - ring[j + 1]![0] * ring[j]![1];
      a += (i === 0 ? 1 : -1) * Math.abs(s / 2);
    });
  return a;
}

/** Russian-held area from a front file, in map units, not yet clipped to Ukraine. */
export function ruAreaFromFront(front: FrontGeoJson): PcMulti {
  const polys: PcPoly[] = [];
  for (const f of front.features) {
    if (f.geometry.type !== 'Polygon') continue;
    const rings = f.geometry.coordinates.map((ring) => ring.map((c) => projectQ(c) as [number, number]));
    polys.push(rings);
  }
  return polys.length ? polygonClipping.union(polys[0]!, ...polys.slice(1)) : [];
}

/** Russian-held share (0–1) of each Ukrainian province. Crimea and Sevastopol are always 1. */
export function provinceShares(map: MapData, ru: PcMulti): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of map.provinces) {
    if (p.country !== 'UA') continue;
    if (ALWAYS_RU_OBLASTS.includes(p.oblast)) {
      out.set(p.id, 1);
      continue;
    }
    const geom = provincePolys(p);
    const total = multiArea(geom);
    const inter = ru.length ? multiArea(polygonClipping.intersection(geom, ru)) : 0;
    out.set(p.id, total > 0 ? inter / total : 0);
  }
  return out;
}

/** Russian-held share (%) per oblast computed from the line geometry itself. */
export function oblastSharesPct(map: MapData, ru: PcMulti): Record<string, number> {
  const area = new Map<string, number>();
  const ruArea = new Map<string, number>();
  for (const p of map.provinces) {
    if (p.country !== 'UA') continue;
    const geom = provincePolys(p);
    const total = multiArea(geom);
    const inter = ALWAYS_RU_OBLASTS.includes(p.oblast)
      ? total
      : ru.length
        ? multiArea(polygonClipping.intersection(geom, ru))
        : 0;
    area.set(p.oblast, (area.get(p.oblast) ?? 0) + total);
    ruArea.set(p.oblast, (ruArea.get(p.oblast) ?? 0) + inter);
  }
  const out: Record<string, number> = {};
  for (const [o, a] of area) out[o] = (100 * (ruArea.get(o) ?? 0)) / a;
  // The calibration table lists Crimea and Sevastopol together.
  const crimeaA = (area.get('crimea') ?? 0) + (area.get('sevastopol') ?? 0);
  if (crimeaA > 0) out['crimea'] = (100 * ((ruArea.get('crimea') ?? 0) + (ruArea.get('sevastopol') ?? 0))) / crimeaA;
  out['ukraine'] =
    (100 * [...ruArea.values()].reduce((s, v) => s + v, 0)) / [...area.values()].reduce((s, v) => s + v, 0);
  return out;
}

export function lineToMap(front: FrontGeoJson): XY[] | null {
  const f = front.features.find((x) => x.properties.kind === 'frontline');
  if (!f || f.geometry.type !== 'LineString') return null;
  return f.geometry.coordinates.map((c) => projectQ(c));
}

/** Start control for one province from its Russian-held share (0–1). Null = plain Ukrainian. */
export function controlFromShare(share: number): ProvinceControl | null {
  const ruPct = Math.round(share * 100);
  const owner = share > 0.5 ? 'RU' : 'UA';
  const minority = owner === 'RU' ? 100 - ruPct : ruPct;
  const greyZone = ruPct >= 20 && ruPct <= 80;
  if (owner === 'UA' && !greyZone) return null;
  return { owner, controlPct: greyZone ? minority : 0, greyZone };
}

