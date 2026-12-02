// Geometry helpers for the offline build scripts. These run in Node only and may use
// floating point and Math freely; the game simulation never imports this file.

export type LonLat = [number, number];
export type XY = [number, number];
/** A polygon as rings: first ring outer, the rest holes. */
export type Poly = XY[][];

/** Projection used for map.json: Lambert azimuthal equal-area, in kilometres. */
export const PROJECTION = { type: 'laea' as const, lon0: 31.5, lat0: 48.5, earthRadiusKm: 6371.0088 };

/** map.json stores coordinates as integers in this unit (0.1 km = 100 m). */
export const COORD_UNITS_PER_KM = 10;

const DEG = Math.PI / 180;
const sinLat0 = Math.sin(PROJECTION.lat0 * DEG);
const cosLat0 = Math.cos(PROJECTION.lat0 * DEG);

export function projectKm([lon, lat]: LonLat): XY {
  const phi = lat * DEG;
  const lam = (lon - PROJECTION.lon0) * DEG;
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const cosLam = Math.cos(lam);
  const k = Math.sqrt(2 / (1 + sinLat0 * sinPhi + cosLat0 * cosPhi * cosLam));
  const R = PROJECTION.earthRadiusKm;
  return [R * k * cosPhi * Math.sin(lam), R * k * (cosLat0 * sinPhi - sinLat0 * cosPhi * cosLam)];
}

export function unprojectKm([x, y]: XY): LonLat {
  const R = PROJECTION.earthRadiusKm;
  const rho = Math.hypot(x, y);
  if (rho === 0) return [PROJECTION.lon0, PROJECTION.lat0];
  const c = 2 * Math.asin(rho / (2 * R));
  const sinC = Math.sin(c);
  const cosC = Math.cos(c);
  const lat = Math.asin(cosC * sinLat0 + (y * sinC * cosLat0) / rho);
  const lon = PROJECTION.lon0 * DEG + Math.atan2(x * sinC, rho * cosLat0 * cosC - y * sinLat0 * sinC);
  return [lon / DEG, lat / DEG];
}

/** Project to integer map units. Equal points after quantisation are shared vertices. */
export function projectQ(p: LonLat): XY {
  const [x, y] = projectKm(p);
  return [Math.round(x * COORD_UNITS_PER_KM), Math.round(y * COORD_UNITS_PER_KM)];
}

export function ringSignedArea(ring: XY[]): number {
  let a = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const p = ring[i]!;
    const q = ring[(i + 1) % n]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

export function polyArea(poly: Poly): number {
  let a = 0;
  poly.forEach((ring, i) => {
    const r = Math.abs(ringSignedArea(ring));
    a += i === 0 ? r : -r;
  });
  return a;
}

/** Remove the closing duplicate point and consecutive duplicates. */
export function cleanRing(ring: XY[]): XY[] {
  const out: XY[] = [];
  for (const p of ring) {
    const last = out[out.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
  }
  const first = out[0];
  const last = out[out.length - 1];
  if (out.length > 1 && first && last && first[0] === last[0] && first[1] === last[1]) out.pop();
  return out;
}

export function pointInRing(pt: XY, ring: XY[]): boolean {
  let inside = false;
  const [x, y] = pt;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInPoly(pt: XY, poly: Poly): boolean {
  if (!poly[0] || !pointInRing(pt, poly[0])) return false;
  for (let i = 1; i < poly.length; i++) if (pointInRing(pt, poly[i]!)) return false;
  return true;
}

export function pointInMulti(pt: XY, polys: Poly[]): boolean {
  return polys.some((p) => pointInPoly(pt, p));
}

export function segDist2(p: XY, a: XY, b: XY): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const x = a[0] + t * dx - p[0];
  const y = a[1] + t * dy - p[1];
  return x * x + y * y;
}

/** Douglas–Peucker on an open polyline, always keeping both endpoints. */
export function simplifyLine(pts: XY[], tolerance: number): XY[] {
  if (pts.length <= 2) return pts.slice();
  const tol2 = tolerance * tolerance;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop()!;
    let maxD = -1;
    let idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = segDist2(pts[i]!, pts[s]!, pts[e]!);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (idx >= 0 && maxD > tol2) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

export function bboxOf(points: Iterable<XY>): [number, number, number, number] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
}

export function polyCentroid(poly: Poly): XY {
  const ring = poly[0]!;
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const p = ring[i]!;
    const q = ring[(i + 1) % n]!;
    const f = p[0] * q[1] - q[0] * p[1];
    a += f;
    cx += (p[0] + q[0]) * f;
    cy += (p[1] + q[1]) * f;
  }
  if (a === 0) return ring[0]!;
  return [cx / (3 * a), cy / (3 * a)];
}

/** A point guaranteed to be inside the largest polygon (centroid, or a scanline midpoint). */
export function interiorPoint(polys: Poly[]): XY {
  const largest = polys.reduce((best, p) => (polyArea(p) > polyArea(best) ? p : best), polys[0]!);
  const c = polyCentroid(largest);
  if (pointInPoly(c, largest)) return c;
  const [, minY, , maxY] = bboxOf(largest[0]!);
  for (let f = 0.5, step = 0.05; f > 0 && f < 1; f = f + step * (step > 0 ? 1 : -1), step = -step * 1.0) {
    const y = minY + (maxY - minY) * f + 0.5;
    const xs: number[] = [];
    for (const ring of largest) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i]!;
        const [xj, yj] = ring[j]!;
        if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
      }
    }
    xs.sort((a, b) => a - b);
    let best: XY | null = null;
    let bestW = 0;
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const w = xs[i + 1]! - xs[i]!;
      if (w > bestW) {
        bestW = w;
        best = [(xs[i]! + xs[i + 1]!) / 2, y];
      }
    }
    if (best) return best;
    if (Math.abs(step) < 0.001) break;
  }
  return c;
}

/** GeoJSON (Multi)Polygon coordinates → list of polygons in lon/lat. */
export function geoPolygons(geom: { type: string; coordinates: unknown } | null): LonLat[][][] {
  if (!geom) return [];
  if (geom.type === 'Polygon') return [geom.coordinates as LonLat[][]];
  if (geom.type === 'MultiPolygon') return geom.coordinates as LonLat[][][];
  return [];
}

export function geoLines(geom: { type: string; coordinates: unknown } | null): LonLat[][] {
  if (!geom) return [];
  if (geom.type === 'LineString') return [geom.coordinates as LonLat[]];
  if (geom.type === 'MultiLineString') return geom.coordinates as LonLat[][];
  return [];
}

export function slug(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’ʼ`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
