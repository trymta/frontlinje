// Trees and buildings on levels 4 and 5 (docs/kamp.md, sections 14 and 16), in cells of 1 km
// around the camera. Trees are instanced along the forest belts and in the woods; buildings are
// the OpenStreetMap footprints in a slice, raised to houses with roofs, and procedural villages
// at the towns elsewhere. Wear breaks the trees and turns houses into ruins.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bushGeometry, treeGeometry } from './models';
import { fieldAt, GROUND, hash01, proceduralGround, type Ground, type Slice } from './terrain';
import type { ProvinceInfo } from './TerrainTiles';

const CELL = 1000;
const MAX_TREES_PER_CELL = 9000;

export interface PropsEnv {
  slices: readonly Slice[];
  provinceAt: (x: number, y: number) => ProvinceInfo | undefined;
  /** Height of the ground in scene z. */
  height: (x: number, y: number) => number;
  /** Town anchors (villages) in metres. */
  towns: () => readonly { x: number; y: number }[];
}

interface Cell {
  key: string;
  group: THREE.Group;
  used: number;
}

const TREE_COLORS = { summer: ['#3f5128', '#4a5a2c', '#36461f', '#55602f'], autumn: ['#7a6a2c', '#8a5a26', '#5f5a28', '#6b4a22'], winter: ['#5a5148', '#4f4840', '#62594e', '#55504a'], mud: ['#4a5530', '#46502d', '#525a33', '#3e4a28'] };

export class Props {
  readonly group = new THREE.Group();
  private readonly cells = new Map<string, Cell>();
  private readonly env: PropsEnv;
  origin: [number, number] = [0, 0];
  season: keyof typeof TREE_COLORS = 'summer';
  density = 1;
  shadows = false;
  private frame = 0;
  private readonly treeGeo = [treeGeometry(0), treeGeometry(1), treeGeometry(2)];
  private readonly bushGeo = bushGeometry();
  private readonly treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  private readonly houseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  private readonly sliceBuildings: { x: number; y: number; ring: number[]; h?: number }[][] = [];

  constructor(env: PropsEnv) {
    this.env = env;
  }

  /** Building centres per slice (the slices load after the view is made). */
  private indexSlices(): void {
    if (this.sliceBuildings.length === this.env.slices.length) return;
    this.sliceBuildings.length = 0;
    for (const s of this.env.slices) {
      this.sliceBuildings.push(
        // Footprints over 5000 m² are farm complexes outlined as one building in the source
        // data; drawn as one huge flat roof they cover whole fields, so they are left out.
        s.buildings.filter((b) => ringArea(b.r[0]!) <= 5000).map((b) => {
          const r = b.r[0]!;
          let x = 0;
          let y = 0;
          for (let k = 0; k < r.length; k += 2) {
            x += r[k]!;
            y += r[k + 1]!;
          }
          return { x: s.origin[0] + x / (r.length / 2), y: s.origin[1] + y / (r.length / 2), ring: r.map((v, k) => v + s.origin[k % 2]!), h: b.h };
        }),
      );
    }
  }

  clear(): void {
    for (const c of this.cells.values()) this.disposeCell(c);
    this.cells.clear();
  }

  get count(): number {
    return this.cells.size;
  }

  /** Keep the cells within `radius` metres of the target built (two new cells per frame). */
  update(target: { x: number; y: number }, radius: number): void {
    this.frame++;
    const r = Math.ceil(radius / CELL);
    const ci = Math.floor(target.x / CELL);
    const cj = Math.floor(target.y / CELL);
    const want: [number, number, number][] = [];
    for (let j = cj - r; j <= cj + r; j++)
      for (let i = ci - r; i <= ci + r; i++) {
        const d = Math.hypot((i + 0.5) * CELL - target.x, (j + 0.5) * CELL - target.y);
        if (d <= radius + CELL) want.push([i, j, d]);
      }
    want.sort((a, b) => a[2] - b[2]);
    let built = 0;
    for (const [i, j] of want) {
      const key = `${i},${j}`;
      let c = this.cells.get(key);
      if (!c && built < 2) {
        c = this.build(i, j);
        this.cells.set(key, c);
        built++;
      }
      if (c) c.used = this.frame;
    }
    for (const [key, c] of this.cells) {
      c.group.position.set(-this.origin[0], -this.origin[1], 0);
      if (this.frame - c.used > 90) {
        this.disposeCell(c);
        this.cells.delete(key);
      }
    }
  }

  private disposeCell(c: Cell): void {
    this.group.remove(c.group);
    c.group.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
      else if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
  }

  private groundAt(x: number, y: number, prov: ProvinceInfo | undefined): Ground {
    for (const s of this.env.slices) {
      const h = s.sizeM / 2;
      if (Math.abs(x - s.origin[0]) < h && Math.abs(y - s.origin[1]) < h) {
        const i = Math.floor((x - s.origin[0] + h) / 10);
        const j = Math.floor((y - s.origin[1] + h) / 10);
        return s.ground[j * s.groundN + i] as Ground;
      }
    }
    return prov ? proceduralGround(x, y, prov.terrain) : GROUND.water;
  }

  /**
   * What grows at a spot (section 16: the steppe is fields broken by tree lines): null for
   * nothing, -1 for a forest mix, else a kind (0 poplar, 1 broad tree, 3 bush). Woods and
   * forest belts; orchards in the yards; tree lines and hedges along roads, tracks and field
   * edges; a lone bush or tree in the grass.
   */
  private vegetation(x: number, y: number, prov: ProvinceInfo | undefined): number | null {
    const g = this.groundAt(x, y, prov);
    if (g === GROUND.forest) return -1;
    if (g === GROUND.water || g === GROUND.road || g === GROUND.track || g === GROUND.military) return null;
    const r = hash01(Math.floor(x * 3.1), Math.floor(y * 2.7), 71);
    // Gaps along the lines, so they read as planted rows and not as walls.
    const gap = hash01(Math.floor(x / 40), Math.floor(y / 40), 72) < 0.25;
    // Gardens: a few fruit trees and bushes, so the houses stay visible.
    if (g === GROUND.yard) return r < 0.08 ? 1 : r < 0.15 ? 3 : null;
    const near = (d: number) => {
      const a = this.groundAt(x + d, y, prov);
      const b = this.groundAt(x - d, y, prov);
      const c = this.groundAt(x, y + d, prov);
      const e = this.groundAt(x, y - d, prov);
      return [a, b, c, e];
    };
    const n6 = near(7);
    if (!gap && n6.some((k) => k === GROUND.road)) return r < 0.55 ? (r < 0.3 ? 0 : 1) : r < 0.75 ? 3 : null;
    if (!gap && n6.some((k) => k === GROUND.track)) return r < 0.25 ? 1 : r < 0.5 ? 3 : null;
    // Field edge: the crop changes within a few metres.
    if (!gap && n6.some((k) => k !== g && k !== GROUND.road && k !== GROUND.track && k !== GROUND.water)) return r < 0.2 ? 1 : r < 0.55 ? 3 : null;
    if (g === GROUND.grass) return r < 0.03 ? 3 : r < 0.04 ? 1 : null;
    return null;
  }

  private build(i: number, j: number): Cell {
    const group = new THREE.Group();
    const x0 = i * CELL;
    const y0 = j * CELL;
    const prov = this.env.provinceAt(x0 + CELL / 2, y0 + CELL / 2);
    const wear = prov?.wear ?? 0;
    // Trees on a jittered 6 m grid wherever the ground is forest.
    const spots: [number, number, number, number][][] = [[], [], [], []];
    const step = 6 / Math.sqrt(Math.max(0.05, this.density));
    let n = 0;
    for (let y = y0; y < y0 + CELL && n < MAX_TREES_PER_CELL; y += step)
      for (let x = x0; x < x0 + CELL && n < MAX_TREES_PER_CELL; x += step) {
        const jx = x + (hash01(Math.floor(x), Math.floor(y), 61) - 0.5) * step;
        const jy = y + (hash01(Math.floor(x), Math.floor(y), 62) - 0.5) * step;
        const veg = this.vegetation(jx, jy, prov);
        if (veg === null) continue;
        const h = hash01(Math.floor(jx), Math.floor(jy), 63);
        // Broken trees with the wear (section 7: over 50 the forest no longer hides).
        const broken = hash01(Math.floor(jx), Math.floor(jy), 64) * 100 < wear * 0.9;
        const kind = broken ? 2 : veg >= 0 ? veg : h < 0.45 ? 0 : h < 0.9 ? 1 : 3;
        const size = kind === 3 ? 0.6 + 0.8 * hash01(Math.floor(jx), Math.floor(jy), 65) : 0.7 + 0.6 * hash01(Math.floor(jx), Math.floor(jy), 65);
        spots[kind]!.push([jx, jy, size, hash01(Math.floor(jx), Math.floor(jy), 66) * Math.PI * 2]);
        n++;
      }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const col = new THREE.Color();
    const palette = TREE_COLORS[this.season];
    spots.forEach((list, kind) => {
      if (!list.length) return;
      const geo = kind === 3 ? this.bushGeo : this.treeGeo[kind]!;
      const mesh = new THREE.InstancedMesh(geo, this.treeMat, list.length);
      list.forEach(([x, y, s, rot], k) => {
        q.setFromAxisAngle(zAxis, rot);
        m.compose(new THREE.Vector3(x, y, this.env.height(x, y) - 0.3), q, new THREE.Vector3(s, s, s * (0.85 + 0.3 * hash01(k, kind, 67))));
        mesh.setMatrixAt(k, m);
        col.set(palette[Math.floor(hash01(Math.floor(x), Math.floor(y), 68) * palette.length)]!);
        mesh.setColorAt(k, col);
      });
      mesh.castShadow = this.shadows;
      mesh.receiveShadow = false;
      mesh.computeBoundingSphere();
      group.add(mesh);
    });
    // Buildings.
    const houses = this.buildings(x0, y0, wear);
    if (houses) {
      const mesh = new THREE.Mesh(houses, this.houseMat);
      mesh.castShadow = this.shadows;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    group.position.set(-this.origin[0], -this.origin[1], 0);
    this.group.add(group);
    return { key: `${i},${j}`, group, used: this.frame };
  }

  /** Walls and roofs of all buildings whose centre is in the cell, as one mesh. */
  private buildings(x0: number, y0: number, wear: number): THREE.BufferGeometry | null {
    this.indexSlices();
    const parts: THREE.BufferGeometry[] = [];
    const inCell = (x: number, y: number) => x >= x0 && x < x0 + CELL && y >= y0 && y < y0 + CELL;
    let fromSlice = false;
    for (const list of this.sliceBuildings)
      for (const b of list) {
        if (!inCell(b.x, b.y)) continue;
        fromSlice = true;
        const g = this.house(b.ring, b.h, wear, b.x, b.y);
        if (g) parts.push(g);
      }
    // Procedural villages at the towns outside the slices: houses along two streets.
    const inAnySlice = this.env.slices.some((s) => Math.abs(x0 + CELL / 2 - s.origin[0]) < s.sizeM / 2 && Math.abs(y0 + CELL / 2 - s.origin[1]) < s.sizeM / 2);
    if (!fromSlice && !inAnySlice) {
      for (const t of this.env.towns()) {
        if (Math.abs(t.x - (x0 + CELL / 2)) > CELL * 1.5 || Math.abs(t.y - (y0 + CELL / 2)) > CELL * 1.5) continue;
        const ang = fieldAt(t.x, t.y).angle;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        for (let k = 0; k < 90; k++) {
          const street = k % 3;
          const along = (Math.floor(k / 3) - 15) * 28 + (hash01(k, 1, 71) - 0.5) * 6;
          const across = (street - 1) * 220 + (k % 2 === 0 ? 18 : -18);
          const x = t.x + along * c - across * s;
          const y = t.y + along * s + across * c;
          if (!inCell(x, y)) continue;
          const w = 8 + 4 * hash01(k, 2, 72);
          const d = 9 + 5 * hash01(k, 3, 73);
          const ring = rect(x, y, w, d, ang);
          const g = this.house(ring, undefined, wear, x, y);
          if (g) parts.push(g);
        }
      }
    }
    if (!parts.length) return null;
    const g = mergeGeometries(parts, false);
    for (const p of parts) p.dispose();
    return g;
  }

  /** One building: walls up to the eaves and a gable roof on small houses, flat on large ones. */
  private house(ring: number[], h: number | undefined, wear: number, cx: number, cy: number): THREE.BufferGeometry | null {
    const m = ring.length / 2;
    if (m < 3) return null;
    let area = 0;
    for (let k = 0; k < m; k++) {
      const k2 = (k + 1) % m;
      area += ring[2 * k]! * ring[2 * k2 + 1]! - ring[2 * k2]! * ring[2 * k + 1]!;
    }
    area = Math.abs(area / 2);
    if (area < 6) return null;
    const ground = Math.min(...Array.from({ length: m }, (_, k) => this.env.height(ring[2 * k]!, ring[2 * k + 1]!))) - 0.5;
    const big = area > 400;
    const hsh = hash01(Math.floor(cx), Math.floor(cy), 81);
    // Damage in five steps with the province's wear (section 20): roofs go first, then walls.
    const damage = hsh * 100 < wear ? Math.min(4, Math.floor((wear / 100) * 5 * (0.5 + hsh))) : 0;
    let eaves = h ? Math.max(2.6, h * 0.75) : big ? 5 + 2 * hsh : 2.8 + 0.6 * hsh;
    if (damage >= 3) eaves *= 0.45 + 0.2 * hsh;
    const wall = new THREE.Color(big ? '#9d9a8e' : ['#d8d2c2', '#cfc6b0', '#e2ddd0', '#b9ae98', '#c9c0a8'][Math.floor(hsh * 5)]!);
    const roof = new THREE.Color(big ? '#6b6e6c' : ['#5d6a6e', '#7a4a3a', '#6e6e6a', '#5f5a50', '#4f6a5a'][Math.floor(hash01(Math.floor(cx), 2, 82) * 5)]!);
    if (damage >= 2) wall.multiplyScalar(0.7);
    const pos: number[] = [];
    const col: number[] = [];
    const tri = (a: number[], b: number[], c: number[], color: THREE.Color) => {
      pos.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) col.push(color.r, color.g, color.b);
    };
    // Make the ring counter-clockwise.
    const pts: [number, number][] = [];
    for (let k = 0; k < m; k++) pts.push([ring[2 * k]!, ring[2 * k + 1]!]);
    let sa = 0;
    for (let k = 0; k < m; k++) sa += pts[k]![0] * pts[(k + 1) % m]![1] - pts[(k + 1) % m]![0] * pts[k]![1];
    if (sa < 0) pts.reverse();
    const top = ground + 0.5 + eaves;
    for (let k = 0; k < m; k++) {
      const [ax, ay] = pts[k]!;
      const [bx, by] = pts[(k + 1) % m]!;
      tri([ax, ay, ground], [bx, by, ground], [bx, by, top], wall);
      tri([ax, ay, ground], [bx, by, top], [ax, ay, top], wall);
    }
    if (damage >= 3) {
      // Ruin: no roof, rubble in the walls' colour.
    } else if (m === 4 && !big && damage < 1) {
      // Gable roof along the long side.
      const e0 = Math.hypot(pts[1]![0] - pts[0]![0], pts[1]![1] - pts[0]![1]);
      const e1 = Math.hypot(pts[2]![0] - pts[1]![0], pts[2]![1] - pts[1]![1]);
      const [a, b, c, d] = e0 >= e1 ? [0, 1, 2, 3] : [1, 2, 3, 0];
      const P = (i: number) => pts[i]!;
      const mid = (i: number, j: number) => [(P(i)[0] + P(j)[0]) / 2, (P(i)[1] + P(j)[1]) / 2];
      const ridge = top + Math.min(e0, e1) * 0.45;
      const r1 = [...mid(d, a), ridge];
      const r2 = [...mid(b, c), ridge];
      const A = [...P(a), top];
      const B = [...P(b), top];
      const C = [...P(c), top];
      const D = [...P(d), top];
      tri(A, B, r2, roof);
      tri(A, r2, r1, roof);
      tri(C, D, r1, roof);
      tri(C, r1, r2, roof);
      tri(B, C, r2, wall);
      tri(D, A, r1, wall);
    } else {
      // Flat roof (fan from the first corner works for the convex footprints most buildings have).
      const rc = damage >= 1 ? roof.clone().multiplyScalar(0.55) : roof;
      for (let k = 1; k + 1 < m; k++) tri([...pts[0]!, top], [...pts[k]!, top], [...pts[k + 1]!, top], rc);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }
}

function rect(x: number, y: number, w: number, d: number, ang: number): number[] {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const out: number[] = [];
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as const) out.push(x + u * c - v * s, y + u * s + v * c);
  return out;
}

/** Area of a flat ring [x0, y0, x1, y1, …] in square metres (shoelace). */
function ringArea(r: readonly number[]): number {
  let a = 0;
  const m = r.length / 2;
  for (let k = 0; k < m; k++) a += r[2 * k]! * r[2 * ((k + 1) % m) + 1]! - r[2 * ((k + 1) % m)]! * r[2 * k + 1]!;
  return Math.abs(a) / 2;
}
