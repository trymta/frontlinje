// Height and ground cover for levels 4 and 5 (docs/kamp.md, section 14, Teknisk løsning). Pure,
// no Three.js. Coordinates are metres in the map projection (map units × 100).
//
// Inside a slice (public/slices, built by scripts/fetch-slice.py) the height comes from the
// Copernicus DEM and the ground from OpenStreetMap: fields, forest belts, roads, water and
// buildings where they really are. Everywhere else the same things are made procedurally from
// the province's terrain, so zooming in works on the whole map until more slices are built.

export interface SliceData {
  name: string;
  source: string;
  center: [number, number];
  /** Slice centre in metres. */
  origin: [number, number];
  sizeM: number;
  dem: { n: number; step: number; file: string };
  buildings: { r: number[][]; h?: number; c?: string }[];
  areas: { t: string; s: string | null; c: string | null; r?: number[][]; l?: number[] }[];
  water: { c: string | null; r?: number[][]; l?: number[] }[];
  roads: { c: string; l: number[] }[];
}

export interface Slice extends SliceData {
  /** Heights in decimetres, row 0 at the south edge. */
  heights: Int16Array;
  /** Ground class per cell of GROUND_CELL_M, row 0 south. */
  ground: Uint8Array;
  groundN: number;
}

/** Ground classes, drawn with their own colour and pattern. */
export const GROUND = {
  soil: 0,
  wheat: 1,
  green: 2,
  sunflower: 3,
  grass: 4,
  forest: 5,
  yard: 6,
  road: 7,
  track: 8,
  water: 9,
  military: 10,
} as const;
export type Ground = (typeof GROUND)[keyof typeof GROUND];

export const GROUND_CELL_M = 10;

/** Integer hash to 0–1. */
export function hash01(x: number, y: number, s = 0): number {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise in 0–1 with cells of `cell` metres. */
export function valueNoise(x: number, y: number, cell: number, seed: number): number {
  const fx = x / cell;
  const fy = y / cell;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = hash01(ix, iy, seed);
  const b = hash01(ix + 1, iy, seed);
  const c = hash01(ix, iy + 1, seed);
  const d = hash01(ix + 1, iy + 1, seed);
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

/** Procedural height (metres) outside the slices: broad steppe relief and small bumps. */
export function proceduralHeight(x: number, y: number): number {
  return 90 + 40 * valueNoise(x, y, 9000, 1) + 15 * valueNoise(x, y, 2500, 2) + 3 * valueNoise(x, y, 400, 3) + 0.6 * valueNoise(x, y, 60, 4);
}

/** Load a slice built by scripts/fetch-slice.py. */
/**
 * Heights (decimetres) from the slice's DEM image: an opaque RGB PNG with height + 32768 split
 * into R (high byte) and G (low byte), given here as RGBA pixels.
 */
export function demFromRgba(rgba: ArrayLike<number>, n: number): Int16Array {
  const out = new Int16Array(n * n);
  for (let i = 0; i < n * n; i++) out[i] = ((rgba[i * 4]! << 8) | rgba[i * 4 + 1]!) - 32768;
  return out;
}

export function makeSlice(data: SliceData, heights: Int16Array): Slice {
  const groundN = Math.round(data.sizeM / GROUND_CELL_M);
  const ground = new Uint8Array(groundN * groundN);
  rasterizeSlice(data, ground, groundN, -data.sizeM / 2, -data.sizeM / 2, GROUND_CELL_M);
  return { ...data, heights, ground, groundN };
}

function inside(s: Slice, x: number, y: number): boolean {
  const h = s.sizeM / 2;
  return Math.abs(x - s.origin[0]) < h && Math.abs(y - s.origin[1]) < h;
}

/** DEM height in metres at a point inside the slice (bilinear). */
export function sliceHeight(s: Slice, x: number, y: number): number {
  const n = s.dem.n;
  const fx = Math.min(n - 1.001, Math.max(0, (x - s.origin[0] + s.sizeM / 2) / s.dem.step));
  const fy = Math.min(n - 1.001, Math.max(0, (y - s.origin[1] + s.sizeM / 2) / s.dem.step));
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const H = s.heights;
  const a = H[iy * n + ix]!;
  const b = H[iy * n + ix + 1]!;
  const c = H[(iy + 1) * n + ix]!;
  const d = H[(iy + 1) * n + ix + 1]!;
  return ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty) / 10;
}

/**
 * Height in metres anywhere: the DEM inside a slice, blended into the procedural relief over
 * the last 800 m of its edge, plus half a metre of small unevenness (furrows, ditches).
 */
export function heightAt(slices: readonly Slice[], x: number, y: number): number {
  const micro = 0.5 * valueNoise(x, y, 25, 5);
  for (const s of slices) {
    if (!inside(s, x, y)) continue;
    const edge = s.sizeM / 2 - Math.max(Math.abs(x - s.origin[0]), Math.abs(y - s.origin[1]));
    const t = Math.min(1, edge / 800);
    const proc = proceduralHeight(x, y);
    const dem = sliceHeight(s, x, y);
    // Shift the procedural relief so it meets the slice's mean height.
    return dem * t + (proc - 90 + sliceMean(s)) * (1 - t) + micro;
  }
  return proceduralHeight(x, y) + micro;
}

const means = new WeakMap<Slice, number>();
function sliceMean(s: Slice): number {
  let m = means.get(s);
  if (m === undefined) {
    let sum = 0;
    for (const v of s.heights) sum += v;
    m = sum / s.heights.length / 10 - 40 * 0.5 - 15 * 0.5;
    means.set(s, m);
  }
  return m;
}

/** Ground class at a point inside a slice, or undefined outside. */
export function sliceGround(s: Slice, x: number, y: number): Ground | undefined {
  if (!inside(s, x, y)) return undefined;
  const i = Math.floor((x - s.origin[0] + s.sizeM / 2) / GROUND_CELL_M);
  const j = Math.floor((y - s.origin[1] + s.sizeM / 2) / GROUND_CELL_M);
  return s.ground[Math.min(s.groundN - 1, j) * s.groundN + Math.min(s.groundN - 1, i)] as Ground;
}

/**
 * Procedural fields where no slice is: a grid of long fields turned per area of about 6 km,
 * with crops by hash. Forest provinces are mostly forest, towns mostly yards.
 */
export function proceduralGround(x: number, y: number, terrain: string): Ground {
  if (terrain === 'forest' && valueNoise(x, y, 700, 11) > 0.35) return GROUND.forest;
  if (terrain === 'marsh' && valueNoise(x, y, 300, 12) > 0.45) return GROUND.grass;
  const f = fieldAt(x, y);
  if (f.belt) return GROUND.forest;
  if (terrain === 'urban' && valueNoise(x, y, 900, 13) > 0.4) return GROUND.yard;
  const crops: Ground[] = [GROUND.wheat, GROUND.soil, GROUND.green, GROUND.sunflower, GROUND.wheat, GROUND.grass];
  return crops[Math.floor(hash01(f.i, f.j, 14) * crops.length)]!;
}

/** The procedural field a point is in, and whether it is in a forest belt on the field's edge. */
export function fieldAt(x: number, y: number): { i: number; j: number; belt: boolean; angle: number } {
  const region = 6000;
  const ri = Math.floor(x / region);
  const rj = Math.floor(y / region);
  const angle = (hash01(ri, rj, 21) - 0.5) * 0.9;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const u = x * c + y * s;
  const v = -x * s + y * c;
  const w = 380 + 200 * hash01(ri, rj, 22);
  const l = 1300 + 900 * hash01(ri, rj, 23);
  const i = Math.floor(u / w);
  const j = Math.floor(v / l);
  const du = u - i * w;
  const dv = v - j * l;
  // Belts of about 15 m along most long edges of the fields (the Soviet shelter belts).
  const belt = (du < 15 && hash01(i, j, 24) < 0.75) || (dv < 12 && hash01(i, j, 25) < 0.35);
  return { i, j, belt, angle };
}

// --- Rasterising the slice's polygons into the ground grid ---------------------------------------

/**
 * Draw the slice's land use, water, roads and yards into a grid of ground classes: n × n cells of
 * `cell` metres with the lower left corner at (ox, oy) in slice metres (row 0 south). Used at
 * 10 m for the whole slice, and at tile resolution for the ground textures, so edges stay sharp.
 */
export function rasterizeSlice(d: SliceData, g: Uint8Array, n: number, ox: number, oy: number, cell: number, field?: Uint8Array): void {
  g.fill(GROUND.grass);
  field?.fill(0);
  const bb = bboxes(d);
  const x1 = ox + n * cell;
  const y1 = oy + n * cell;
  const near = (b: readonly number[]) => b[2]! >= ox - 20 && b[0]! <= x1 + 20 && b[3]! >= oy - 20 && b[1]! <= y1 + 20;
  const toI = (v: number) => (v - ox) / cell;
  const toJ = (v: number) => (v - oy) / cell;
  const fill = (rings: number[][], cls: Ground, f?: readonly [number, number]) => {
    // Even-odd scanline fill over the rings' cells.
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const r of rings) for (let k = 1; k < r.length; k += 2) {
      y0 = Math.min(y0, r[k]!);
      y1 = Math.max(y1, r[k]!);
    }
    const j0 = Math.max(0, Math.floor(toJ(y0)));
    const j1 = Math.min(n - 1, Math.ceil(toJ(y1)));
    for (let j = j0; j <= j1; j++) {
      const yc = oy + (j + 0.5) * cell;
      const xs: number[] = [];
      for (const r of rings) {
        const m = r.length / 2;
        for (let k = 0; k < m; k++) {
          const ax = r[2 * k]!;
          const ay = r[2 * k + 1]!;
          const bx = r[2 * ((k + 1) % m)]!;
          const by = r[2 * ((k + 1) % m) + 1]!;
          if (ay > yc !== by > yc) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil(toI(xs[k]!) - 0.5));
        const i1 = Math.min(n - 1, Math.floor(toI(xs[k + 1]!) - 0.5));
        for (let i = i0; i <= i1; i++) {
          g[j * n + i] = cls;
          if (field && f) {
            field[(j * n + i) * 2] = f[0];
            field[(j * n + i) * 2 + 1] = f[1];
          }
        }
      }
    }
  };
  const line = (pts: number[], widthM: number, cls: Ground) => {
    const r = widthM / 2 / cell;
    for (let k = 0; k + 3 < pts.length; k += 2) {
      const ax = toI(pts[k]!);
      const ay = toJ(pts[k + 1]!);
      const bx = toI(pts[k + 2]!);
      const by = toJ(pts[k + 3]!);
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const cx = ax + ((bx - ax) * s) / steps;
        const cy = ay + ((by - ay) * s) / steps;
        const rr = Math.max(0.5, r);
        for (let j = Math.floor(cy - rr); j <= Math.ceil(cy + rr); j++)
          for (let i = Math.floor(cx - rr); i <= Math.ceil(cx + rr); i++) {
            if (i < 0 || j < 0 || i >= n || j >= n) continue;
            if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= rr * rr + 0.25) g[j * n + i] = cls;
          }
      }
    }
  };
  // Farmland first (crop by hash per polygon), then grass, military, forest and water on top.
  const crops: Ground[] = [GROUND.wheat, GROUND.soil, GROUND.green, GROUND.sunflower, GROUND.wheat];
  d.areas.forEach((a, idx) => {
    if (!a.r || !near(bb.areas[idx]!)) return;
    if (a.c === 'farmland') fill(a.r, crops[Math.floor(hash01(idx, 7, 31) * crops.length)]!, [1 + Math.floor(hash01(idx, 7, 32) * 254), rowAngleByte(a.r[0]!)]);
  });
  for (const [k, a] of d.areas.entries()) if (a.r && near(bb.areas[k]!) && (a.c === 'grassland' || a.c === 'meadow' || a.c === 'grass' || a.s === 'shrub')) fill(a.r, GROUND.grass);
  for (const [k, a] of d.areas.entries()) if (a.r && near(bb.areas[k]!) && (a.c === 'cemetery' || a.c === 'school' || a.c === 'industrial' || a.c === 'brownfield')) fill(a.r, GROUND.yard);
  for (const [k, a] of d.areas.entries()) if (a.r && near(bb.areas[k]!) && a.c === 'military') fill(a.r, GROUND.military);
  // Yards around the houses.
  for (const [k, b] of d.buildings.entries()) {
    if (!near(bb.buildings[k]!)) continue;
    const r = b.r[0]!;
    let cx = 0;
    let cy = 0;
    for (let k = 0; k < r.length; k += 2) {
      cx += r[k]!;
      cy += r[k + 1]!;
    }
    cx /= r.length / 2;
    cy /= r.length / 2;
    line([cx - 12, cy, cx + 12, cy], 30, GROUND.yard);
  }
  for (const [k, a] of d.areas.entries()) if (a.r && near(bb.areas[k]!) && a.s === 'forest') fill(a.r, GROUND.forest);
  for (const [k, a] of d.areas.entries()) if (a.l && near(bb.areas[k]!) && a.s === 'tree') line(a.l, 12, GROUND.forest);
  for (const [k, w] of d.water.entries()) {
    if (!near(bb.water[k]!)) continue;
    // Most mapped streams on the steppe are dry gullies (balkas) with grass; ponds hold water.
    if (w.r) fill(w.r, GROUND.water);
    else if (w.l) line(w.l, w.c === 'stream' ? 8 : 10, w.c === 'stream' ? GROUND.grass : GROUND.water);
  }
  const ROAD_W: Record<string, number> = { primary: 12, secondary: 10, tertiary: 8, residential: 7, unclassified: 6, service: 5, track: 4 };
  for (const [k, r] of d.roads.entries()) {
    if (!near(bb.roads[k]!)) continue;
    if (r.c === 'rail' || r.c === 'footway' || r.c === 'path') continue;
    line(r.l, ROAD_W[r.c] ?? 5, r.c === 'track' ? GROUND.track : GROUND.road);
  }
}

/**
 * The direction the rows of a field run, as a byte (0–255 for 0–180 degrees): along the longest
 * edge of its outer ring, as fields are ploughed along their length. Render only, so Math is fine.
 */
export function rowAngleByte(ring: readonly number[]): number {
  let best = -1;
  let angle = 0;
  const m = ring.length / 2;
  for (let k = 0; k < m; k++) {
    const dx = ring[2 * ((k + 1) % m)]! - ring[2 * k]!;
    const dy = ring[2 * ((k + 1) % m) + 1]! - ring[2 * k + 1]!;
    const len = dx * dx + dy * dy;
    if (len > best) {
      best = len;
      angle = Math.atan2(dy, dx);
    }
  }
  if (angle < 0) angle += Math.PI;
  return Math.min(255, Math.round((angle / Math.PI) * 255));
}

interface Bboxes {
  areas: number[][];
  water: number[][];
  roads: number[][];
  buildings: number[][];
}
const bboxCache = new WeakMap<SliceData, Bboxes>();

/** Bounding boxes [x0, y0, x1, y1] of every feature, so a tile only draws what touches it. */
function bboxes(d: SliceData): Bboxes {
  let b = bboxCache.get(d);
  if (b) return b;
  const of = (rings?: number[][], line?: number[]) => {
    const out = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings ?? (line ? [line] : []))
      for (let k = 0; k + 1 < r.length; k += 2) {
        out[0] = Math.min(out[0]!, r[k]!);
        out[1] = Math.min(out[1]!, r[k + 1]!);
        out[2] = Math.max(out[2]!, r[k]!);
        out[3] = Math.max(out[3]!, r[k + 1]!);
      }
    return out;
  };
  b = {
    areas: d.areas.map((a) => of(a.r, a.l)),
    water: d.water.map((w) => of(w.r, w.l)),
    roads: d.roads.map((r) => of(undefined, r.l)),
    buildings: d.buildings.map((x) => {
      const o = of(x.r);
      return [o[0]! - 15, o[1]! - 15, o[2]! + 15, o[3]! + 15];
    }),
  };
  bboxCache.set(d, b);
  return b;
}
