// Anchor points inside each province (ProvinceAnchors in docs/kamp.md, section 2 and 11).
// Battalions stand on these points, and the map plays the battles out between them.
//
// - front: points along the border towards each neighbour, evenly spaced, a little inside the
//   province. As many as the front width for the province's terrain.
// - rear: 3–6 points in the inner part of the province (reserves, rest).
// - artillery: points 5–15 km behind the border where possible, on a main road if one is near.
// - towns: the cities in the province, and the province centre as its main settlement.
// - junctions: main roads crossing the border, and the bridges at the province.
// - strongpoints: forest edges facing open neighbours, and high ground in mountain provinces.
//   There is no elevation model yet, so heights come from the terrain class only.
//
// Runs in Node at build time (floating point is fine here); the output is integers in map units.

import type { MapData, MapProvince, ProvinceAnchors } from '../../src/sim/mapTypes';
import type { Terrain } from '../../src/sim/types';

type XY = [number, number];

const KM = 10; // map units per km (coordUnitsPerKm)

function rings(p: MapProvince): XY[][] {
  return p.polygons.map((poly) => {
    const r = poly[0]!;
    const out: XY[] = [];
    for (let i = 0; i < r.length; i += 2) out.push([r[i]!, r[i + 1]!]);
    return out;
  });
}

function inRing(pt: XY, ring: XY[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inProvince(pt: XY, rs: XY[][], holes: XY[][]): boolean {
  return rs.some((r) => inRing(pt, r)) && !holes.some((h) => inRing(pt, h));
}

function holesOf(p: MapProvince): XY[][] {
  const out: XY[][] = [];
  for (const poly of p.polygons)
    for (const r of poly.slice(1)) {
      const h: XY[] = [];
      for (let i = 0; i < r.length; i += 2) h.push([r[i]!, r[i + 1]!]);
      out.push(h);
    }
  return out;
}

const key = (p: XY) => `${p[0]},${p[1]}`;
const dist = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const round = (p: XY): [number, number] => [Math.round(p[0]), Math.round(p[1])];

function segDist(p: XY, a: XY, b: XY): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}

/** The longest run of consecutive ring vertices that pass the test, as a polyline. */
function longestRun(ring: XY[], on: (p: XY) => boolean): XY[] {
  const n = ring.length;
  const flags = ring.map(on);
  if (flags.every(Boolean)) return [...ring, ring[0]!];
  let best: XY[] = [];
  const start = flags.findIndex((f) => !f);
  let cur: XY[] = [];
  for (let k = 1; k <= n; k++) {
    const i = (start + k) % n;
    if (flags[i]) cur.push(ring[i]!);
    else {
      if (cur.length > best.length) best = cur;
      cur = [];
    }
  }
  if (cur.length > best.length) best = cur;
  return best;
}

function lineLength(l: XY[]): number {
  let s = 0;
  for (let i = 1; i < l.length; i++) s += dist(l[i - 1]!, l[i]!);
  return s;
}

function pointAlong(l: XY[], d: number): XY {
  for (let i = 1; i < l.length; i++) {
    const s = dist(l[i - 1]!, l[i]!);
    if (d <= s) return lerp(l[i - 1]!, l[i]!, s ? d / s : 0);
    d -= s;
  }
  return l[l.length - 1]!;
}

/** Move a point towards the centre by `km`, but not past 40 % of the way, and keep it inside. */
function inward(p: XY, c: XY, km: number, rs: XY[][], holes: XY[][]): XY {
  const d = dist(p, c);
  if (d < 1) return c;
  for (const f of [Math.min(0.4, (km * KM) / d), 0.25, 0.5, 0.7]) {
    const q = lerp(p, c, f);
    if (inProvince(q, rs, holes)) return q;
  }
  return c;
}

export interface AnchorInput {
  map: Pick<MapData, 'provinces' | 'roads' | 'bridges' | 'cities'>;
  frontWidth: Record<Terrain, number>;
}

export function computeAnchors({ map, frontWidth }: AnchorInput): Map<string, ProvinceAnchors> {
  const byId = new Map(map.provinces.map((p) => [p.id, p]));
  // Which provinces each vertex belongs to (borders share vertices after simplification).
  const owners = new Map<string, Set<string>>();
  const ringsOf = new Map<string, XY[][]>();
  for (const p of map.provinces) {
    const rs = rings(p);
    ringsOf.set(p.id, rs);
    for (const r of rs)
      for (const v of r) {
        const k = key(v);
        let s = owners.get(k);
        if (!s) owners.set(k, (s = new Set()));
        s.add(p.id);
      }
  }
  // Road segments by province, roughly (both ends tested), for artillery and junctions.
  const roadSegs: [XY, XY, string][] = [];
  for (const r of map.roads ?? [])
    for (let i = 2; i < r.points.length; i += 2) roadSegs.push([[r.points[i - 2]!, r.points[i - 1]!], [r.points[i]!, r.points[i + 1]!], r.cls]);

  const out = new Map<string, ProvinceAnchors>();
  for (const p of map.provinces) {
    const rs = ringsOf.get(p.id)!;
    const holes = holesOf(p);
    const c: XY = [p.center[0], p.center[1]];
    const radius = Math.max(5, Math.sqrt(p.areaKm2 / Math.PI) * KM);
    const width = frontWidth[p.terrain];

    // Front places per neighbour.
    const front: Record<string, [number, number][]> = {};
    for (const n of p.neighbors) {
      const q = byId.get(n.id);
      if (!q) continue;
      let best: XY[] = [];
      for (const r of rs) {
        const run = longestRun(r, (v) => owners.get(key(v))!.has(n.id));
        if (lineLength(run) > lineLength(best)) best = run;
      }
      if (best.length < 2) {
        // Neighbours across a gap (river, lake): the stretch of our border nearest to them.
        const qr = ringsOf.get(n.id)!;
        const near = (v: XY) => qr.some((r) => r.some((w, i) => segDist(v, w, r[(i + 1) % r.length]!) < 3 * KM));
        for (const r of rs) {
          const run = longestRun(r, near);
          if (lineLength(run) > lineLength(best)) best = run;
        }
        if (best.length < 2) {
          // Fall back to the border point nearest the neighbour's centre.
          let bp: XY = rs[0]![0]!;
          for (const r of rs) for (const v of r) if (dist(v, q.center as XY) < dist(bp, q.center as XY)) bp = v;
          best = [bp, bp];
        }
      }
      const len = lineLength(best);
      const pts: [number, number][] = [];
      for (let i = 0; i < width; i++) {
        const along = pointAlong(best, ((i + 0.5) / width) * len);
        pts.push(round(inward(along, c, 1.5, rs, holes)));
      }
      front[n.id] = pts;
    }

    // Rear places: a ring at 35–50 % of the way to the border.
    const rearCount = Math.max(3, Math.min(6, Math.round(p.areaKm2 / 150) + 2));
    const rear: [number, number][] = [];
    for (let i = 0; i < rearCount; i++) {
      const a = (i / rearCount) * 2 * Math.PI + 0.3;
      let placed = false;
      for (const f of [0.45, 0.35, 0.25, 0.15]) {
        const q: XY = [c[0] + Math.cos(a) * radius * f, c[1] + Math.sin(a) * radius * f];
        if (inProvince(q, rs, holes)) {
          rear.push(round(q));
          placed = true;
          break;
        }
      }
      if (!placed) rear.push(round(c));
    }

    // Artillery places: road points 5–15 km inside the border if there are any, else the rear ring.
    const borderDist = (v: XY) => {
      let d = Infinity;
      for (const r of rs) for (let i = 0; i < r.length; i++) d = Math.min(d, segDist(v, r[i]!, r[(i + 1) % r.length]!));
      return d;
    };
    const roadPts: XY[] = [];
    for (const [a, b] of roadSegs) {
      if (dist(a, c) > radius * 1.5) continue;
      const m = lerp(a, b, 0.5);
      if (inProvince(m, rs, holes)) roadPts.push(m);
    }
    const artillery: [number, number][] = [];
    const goodRoad = roadPts.filter((v) => {
      const d = borderDist(v);
      return d >= 5 * KM && d <= 15 * KM;
    });
    const pool = goodRoad.length ? goodRoad : roadPts.length ? roadPts : rear.map((r) => r as XY);
    const artCount = Math.min(3, pool.length);
    for (let i = 0; i < artCount; i++) {
      // Spread: take points evenly through the pool sorted by angle around the centre.
      const sorted = [...pool].sort((u, v) => Math.atan2(u[1] - c[1], u[0] - c[0]) - Math.atan2(v[1] - c[1], v[0] - c[0]));
      artillery.push(round(sorted[Math.floor(((i + 0.5) / artCount) * sorted.length)]!));
    }
    if (!artillery.length) artillery.push(round(c));

    // Towns: the province centre (main settlement) and the big cities in it.
    const towns: { x: number; y: number; name: string }[] = [{ x: c[0], y: c[1], name: p.name }];
    for (const city of map.cities) if (city.provinceId === p.id && dist([city.x, city.y], c) > 1) towns.push({ x: city.x, y: city.y, name: city.id });

    // Junctions: main roads crossing the border, and bridges at the province.
    const junctions: { x: number; y: number; bridge: boolean }[] = [];
    for (const [a, b] of roadSegs) {
      if (dist(a, c) > radius * 2) continue;
      const ia = inProvince(a, rs, holes);
      const ib = inProvince(b, rs, holes);
      if (ia === ib) continue;
      const m = round(lerp(a, b, 0.5));
      if (junctions.some((j) => dist([j.x, j.y], m) < 2 * KM)) continue;
      junctions.push({ x: m[0], y: m[1], bridge: false });
    }
    for (const br of map.bridges ?? []) if (br.a === p.id || br.b === p.id) junctions.push({ x: br.x, y: br.y, bridge: true });
    junctions.splice(12);

    // Strongpoints.
    const strongpoints: { x: number; y: number; kind: 'height' | 'forest_edge' }[] = [];
    if (p.terrain === 'forest')
      for (const n of p.neighbors) {
        const q = byId.get(n.id);
        if (!q || q.terrain === 'forest' || !front[n.id]) continue;
        const f = front[n.id]!;
        const mid = f[Math.floor(f.length / 2)]!;
        strongpoints.push({ x: mid[0], y: mid[1], kind: 'forest_edge' });
      }
    if (p.terrain === 'mountain') for (const r of rear.slice(0, 3)) strongpoints.push({ x: r[0], y: r[1], kind: 'height' });

    out.set(p.id, { front, rear, artillery, towns, junctions, strongpoints });
  }
  return out;
}
