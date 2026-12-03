// Main roads and bridges from OpenStreetMap (data-raw/osm/roads.geojson, made by
// scripts/fetch-osm-roads.py) mapped onto the provinces:
//
//  - every neighbour pair gets the best road class that crosses their shared border
//  - a border along a river only gets a road if the road crosses on a bridge (OSM bridge=*)
//    or over a dam listed in data-raw/river-crossings.json; such a border is marked bridge
//  - every province gets the length of main road inside it, by class
//
// Provinces are looked up in a raster at RASTER_KM resolution, which is far finer than a
// hromada, and road lines are sampled every SAMPLE_KM.

import fs from 'node:fs';
import { COORD_UNITS_PER_KM, projectQ, simplifyLine, type LonLat, type Poly, type XY } from './geo';
import type { RoadClass } from '../../src/sim/types';

export const ROAD_CLASSES: RoadClass[] = ['secondary', 'primary', 'trunk', 'motorway'];
const RANK: Record<RoadClass, number> = { secondary: 1, primary: 2, trunk: 3, motorway: 4 };
const RASTER_KM = 0.25;
const SAMPLE_KM = 0.2;
/** On a river border that is not between opposite banks, a crossing needs a bridge this close. */
const BRIDGE_NEAR_KM = 2;
/** A road crossing of a river border counts as a bridge object if an OSM bridge is this close. */
const ON_BRIDGE_KM = 0.7;
/** A crossing is named after the nearest named bridge this close. */
const NAME_NEAR_KM = 5;
/** Water between two provinces (outside every polygon) a road may cross in one go. */
const MAX_GAP_KM = 6;

export interface RoadFeature {
  cls: RoadClass;
  bridge: boolean;
  name?: string;
  pts: XY[];
}

export function loadRoads(file: string): RoadFeature[] {
  const fc = JSON.parse(fs.readFileSync(file, 'utf8')) as {
    features: { properties: { class: RoadClass; bridge: boolean; name?: string }; geometry: { coordinates: LonLat[] } }[];
  };
  return fc.features.map((f) => ({
    cls: f.properties.class,
    bridge: f.properties.bridge,
    ...(f.properties.name ? { name: f.properties.name } : {}),
    pts: f.geometry.coordinates.map((c) => projectQ(c)),
  }));
}

/** Province index per raster cell (scanline fill of the unsimplified polygons). */
export class ProvinceRaster {
  readonly cell = RASTER_KM * COORD_UNITS_PER_KM;
  readonly x0: number;
  readonly y0: number;
  readonly w: number;
  readonly h: number;
  readonly data: Int32Array;

  constructor(polysByProvince: Poly[][], box: [number, number, number, number]) {
    this.x0 = box[0];
    this.y0 = box[1];
    this.w = Math.ceil((box[2] - box[0]) / this.cell) + 1;
    this.h = Math.ceil((box[3] - box[1]) / this.cell) + 1;
    this.data = new Int32Array(this.w * this.h).fill(-1);
    polysByProvince.forEach((polys, idx) => {
      for (const poly of polys) this.fill(poly, idx);
    });
  }

  private fill(poly: Poly, idx: number): void {
    // Rows by edge, then even-odd fill between sorted crossings at each cell centre row.
    const rows = new Map<number, number[]>();
    for (const ring of poly)
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!;
        const b = ring[(i + 1) % ring.length]!;
        if (a[1] === b[1]) continue;
        const lo = Math.min(a[1], b[1]);
        const hi = Math.max(a[1], b[1]);
        const r0 = Math.max(0, Math.ceil((lo - this.y0) / this.cell - 0.5));
        const r1 = Math.min(this.h - 1, Math.floor((hi - this.y0) / this.cell - 0.5));
        for (let r = r0; r <= r1; r++) {
          const y = this.y0 + (r + 0.5) * this.cell;
          if (y < lo || y >= hi) continue;
          const x = a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]);
          let l = rows.get(r);
          if (!l) rows.set(r, (l = []));
          l.push(x);
        }
      }
    for (const [r, xs] of rows) {
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const c0 = Math.max(0, Math.ceil((xs[i]! - this.x0) / this.cell - 0.5));
        const c1 = Math.min(this.w - 1, Math.floor((xs[i + 1]! - this.x0) / this.cell - 0.5));
        for (let c = c0; c <= c1; c++) this.data[r * this.w + c] = idx;
      }
    }
  }

  at(p: XY): number {
    const c = Math.floor((p[0] - this.x0) / this.cell);
    const r = Math.floor((p[1] - this.y0) / this.cell);
    if (c < 0 || r < 0 || c >= this.w || r >= this.h) return -1;
    return this.data[r * this.w + c]!;
  }
}

/** A raster on the same grid as `raster` where 0 marks cells west of `line` (north to south). */
export function westRaster(raster: ProvinceRaster, line: XY[]): ProvinceRaster {
  const far = 1e6;
  const north = line[0]!;
  const south = line[line.length - 1]!;
  const westPoly: Poly = [[[north[0], far], ...line, [south[0], -far], [-far, -far], [-far, far]]];
  return new ProvinceRaster([[westPoly]], [raster.x0, raster.y0, raster.x0 + (raster.w - 1) * raster.cell, raster.y0 + (raster.h - 1) * raster.cell]);
}

/**
 * Bank of the land on each side of a border: for every sample point along the shared border,
 * the raster cells of each province within `depthKm` are counted as west or east of the river.
 * Returns the west share (0–1) of a's and of b's strip, or null if either strip is empty.
 */
export function borderBanks(
  raster: ProvinceRaster,
  west: ProvinceRaster,
  edges: [XY, XY][],
  a: number,
  b: number,
  depthKm: number,
): [number, number] | null {
  const cnt = [0, 0, 0, 0]; // a west, a all, b west, b all
  const step = 0.5 * COORD_UNITS_PER_KM;
  const r = Math.round((depthKm * COORD_UNITS_PER_KM) / raster.cell);
  const seen = new Set<number>();
  for (const [p, q] of edges) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    for (let k = 0; k <= n; k++) {
      const x = p[0] + ((q[0] - p[0]) * k) / n;
      const y = p[1] + ((q[1] - p[1]) * k) / n;
      const c0 = Math.floor((x - raster.x0) / raster.cell);
      const r0 = Math.floor((y - raster.y0) / raster.cell);
      for (let dr = -r; dr <= r; dr++)
        for (let dc = -r; dc <= r; dc++) {
          if (dr * dr + dc * dc > r * r) continue;
          const c = c0 + dc;
          const row = r0 + dr;
          if (c < 0 || row < 0 || c >= raster.w || row >= raster.h) continue;
          const i = row * raster.w + c;
          if (seen.has(i)) continue;
          seen.add(i);
          const idx = raster.data[i];
          const o = idx === a ? 0 : idx === b ? 2 : -1;
          if (o < 0) continue;
          cnt[o + 1]!++;
          if (west.data[i] === 0) cnt[o]!++;
        }
    }
  }
  if (!cnt[1] || !cnt[3]) return null;
  return [cnt[0]! / cnt[1]!, cnt[2]! / cnt[3]!];
}

/** One place where a main road crosses a river border. */
export interface RiverCrossing {
  /** Point on the border where the road crosses, in map units. */
  p: XY;
  cls: RoadClass;
  /** True if the road part is an OSM bridge or one is close by (false on dams and on land). */
  onBridge: boolean;
  /** OSM name of the bridge (or of the road, or of a bridge close by), '' if none. */
  name: string;
}

export interface RoadAnalysis {
  /** Best road class across each neighbour border (pair key). */
  edgeRoad: Map<string, RoadClass>;
  /** River borders that a road crosses on a bridge or dam, with the bridge's name. */
  edgeBridge: Map<string, string>;
  /** Every road crossing of each river border (pair key), in road order. */
  edgeCrossings: Map<string, RiverCrossing[]>;
  /** km of road inside each province by class. */
  roadKm: Map<string, Record<RoadClass, number>>;
}

export function analyseRoads(opts: {
  roads: RoadFeature[];
  ids: string[];
  raster: ProvinceRaster;
  pairKey: (a: string, b: string) => string;
  isNeighbour: (key: string) => boolean;
  riverOf: (key: string) => string | undefined;
  /** River borders between provinces on opposite banks: any road across them is a crossing. */
  opposite: (key: string) => boolean;
}): RoadAnalysis {
  const { roads, ids, raster, pairKey, isNeighbour, riverOf, opposite } = opts;
  const step = SAMPLE_KM * COORD_UNITS_PER_KM;

  // Bridge points for naming crossings and for the bridge test on other river borders.
  const cell = 5 * COORD_UNITS_PER_KM;
  const bridgeGrid = new Map<string, { p: XY; name: string | null }[]>();
  for (const r of roads)
    if (r.bridge)
      for (const p of sample(r.pts, step)) {
        const k = `${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`;
        let l = bridgeGrid.get(k);
        if (!l) bridgeGrid.set(k, (l = []));
        l.push({ p, name: r.name ?? null });
      }
  /** The nearest bridge point within `km`: its name ('' if unnamed), or null if none. */
  const bridgeNear = (p: XY, km: number): string | null => {
    const cx = Math.floor(p[0] / cell);
    const cy = Math.floor(p[1] / cell);
    const reach = Math.ceil((km * COORD_UNITS_PER_KM) / cell);
    let best: { d: number; name: string } | null = null;
    let named: { d: number; name: string } | null = null;
    const lim = (km * COORD_UNITS_PER_KM) ** 2;
    for (let dx = -reach; dx <= reach; dx++)
      for (let dy = -reach; dy <= reach; dy++)
        for (const b of bridgeGrid.get(`${cx + dx},${cy + dy}`) ?? []) {
          const d = (b.p[0] - p[0]) ** 2 + (b.p[1] - p[1]) ** 2;
          if (d > lim) continue;
          if (!best || d < best.d) best = { d, name: b.name ?? '' };
          if (b.name && (!named || d < named.d)) named = { d, name: b.name };
        }
    return best ? (named?.name ?? best.name) : null;
  };

  const edgeRoad = new Map<string, RoadClass>();
  const edgeBridge = new Map<string, string>();
  const edgeCrossings = new Map<string, RiverCrossing[]>();
  const roadKm = new Map<string, Record<RoadClass, number>>();
  const maxGap = MAX_GAP_KM / SAMPLE_KM;

  // Consecutive features that join end to start are one road (the fetch script splits roads
  // at bridges), so the province state carries over between them.
  let last = -1;
  let lastPt: XY | null = null;
  let gap = 0;
  let prevEnd: XY | null = null;
  for (const r of roads) {
    const first = r.pts[0]!;
    if (!prevEnd || prevEnd[0] !== first[0] || prevEnd[1] !== first[1]) {
      last = -1;
      lastPt = null;
      gap = 0;
    }
    prevEnd = r.pts[r.pts.length - 1]!;
    const pts = sample(r.pts, step);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]!;
      const idx = raster.at(p);
      if (idx < 0) {
        gap++;
        continue;
      }
      if (i > 0) {
        const km = roadKm.get(ids[idx]!) ?? { secondary: 0, primary: 0, trunk: 0, motorway: 0 };
        km[r.cls] += SAMPLE_KM;
        roadKm.set(ids[idx]!, km);
      }
      if (last >= 0 && idx !== last && gap <= maxGap) {
        const key = pairKey(ids[last]!, ids[idx]!);
        if (isNeighbour(key)) {
          let ok = true;
          if (riverOf(key)) {
            // A road between opposite banks must cross the river. On other river borders the
            // road may cross where the border leaves the river, so it needs a bridge close by.
            const mid: XY = [(lastPt![0] + p[0]) / 2, (lastPt![1] + p[1]) / 2];
            const near = bridgeNear(mid, BRIDGE_NEAR_KM);
            ok = r.bridge || near !== null || opposite(key);
            // Every crossing that becomes a bridge object must be on a bridge or dam: a road on
            // the bank that crosses the coarse river line on land is not one.
            // (A border with no such crossing keeps its other crossings: those are dams.)
            const onBridge = r.bridge || bridgeNear(mid, ON_BRIDGE_KM) !== null;
            if (ok) {
              let list = edgeCrossings.get(key);
              if (!list) edgeCrossings.set(key, (list = []));
              list.push({ p: mid, cls: r.cls, onBridge, name: (r.bridge && r.name) || bridgeNear(mid, ON_BRIDGE_KM) || r.name || '' });
            }
            if (ok) {
              const name = (r.bridge && r.name) || near || bridgeNear(mid, NAME_NEAR_KM) || r.name || '';
              const cur = edgeRoad.get(key);
              if (!cur || RANK[r.cls] > RANK[cur] || !edgeBridge.get(key)) edgeBridge.set(key, name || edgeBridge.get(key) || '');

            }
          }
          if (ok) {
            const cur = edgeRoad.get(key);
            if (!cur || RANK[r.cls] > RANK[cur]) edgeRoad.set(key, r.cls);
          }
        }
      }
      last = idx;
      lastPt = p;
      gap = 0;
    }
  }
  return { edgeRoad, edgeBridge, edgeCrossings, roadKm };
}

/** Points along a line at most `step` apart, including every vertex. */
function sample(pts: XY[], step: number): XY[] {
  const out: XY[] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

/**
 * Road lines for drawing: features of the given classes merged into long lines where they
 * meet end to end (through points where exactly two pieces of the same class meet), then
 * simplified. Lines shorter than minKm are dropped.
 */
export function drawRoads(
  roads: RoadFeature[],
  classes: RoadClass[],
  tolKm: number,
  minKm: number,
  keep: (pts: XY[]) => boolean,
): { cls: RoadClass; points: number[] }[] {
  const out: { cls: RoadClass; points: number[] }[] = [];
  for (const cls of classes) {
    const segs = roads.filter((r) => r.cls === cls && r.pts.length > 1 && keep(r.pts)).map((r) => r.pts);
    const key = (p: XY) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    const at = new Map<string, number[]>();
    segs.forEach((s, i) => {
      for (const p of [s[0]!, s[s.length - 1]!]) {
        const k = key(p);
        let l = at.get(k);
        if (!l) at.set(k, (l = []));
        l.push(i);
      }
    });
    const used = new Uint8Array(segs.length);
    const extend = (line: XY[]) => {
      for (;;) {
        const end = line[line.length - 1]!;
        const l = at.get(key(end))!;
        if (l.length !== 2) return;
        const j = l.find((x) => !used[x]);
        if (j === undefined) return;
        used[j] = 1;
        const s = segs[j]!;
        const fwd = key(s[0]!) === key(end);
        line.push(...(fwd ? s.slice(1) : [...s].reverse().slice(1)));
      }
    };
    segs.forEach((s, i) => {
      if (used[i]) return;
      used[i] = 1;
      const line = [...s];
      extend(line);
      line.reverse();
      extend(line);
      let len = 0;
      for (let k = 1; k < line.length; k++) len += Math.hypot(line[k]![0] - line[k - 1]![0], line[k]![1] - line[k - 1]![1]);
      if (len < minKm * COORD_UNITS_PER_KM) return;
      const simple = simplifyLine(line, tolKm * COORD_UNITS_PER_KM);
      out.push({ cls, points: simple.flatMap((p) => [Math.round(p[0]), Math.round(p[1])]) });
    });
  }
  return out;
}
