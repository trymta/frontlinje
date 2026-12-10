// Trees and buildings on levels 4 and 5 (docs/kamp.md, sections 14 and 16), in cells of 1 km
// around the camera. Trees are instanced along the forest belts and in the woods; buildings are
// the OpenStreetMap footprints in a slice, raised to houses with roofs, and procedural villages
// at the towns elsewhere. Wear breaks the trees and turns houses into ruins.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Grass, windMaterial } from './grass';
import { HOUSE_KIND, houseMaterial, ROOF_STYLE } from './houseMaterial';
import { baleGeometry, bushGeometry, haystackGeometry, poleGeometry, treeGeometry } from './models';
import { fieldAt, GROUND, hash01, proceduralGround, valueNoise, type Ground, type Slice } from './terrain';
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
  private readonly treeGeo = [withBend(treeGeometry(0), 3, 15), withBend(treeGeometry(1), 4, 10), withBend(treeGeometry(2), 2, 6)];
  private readonly bushGeo = withBend(bushGeometry(), 0, 2);
  // Crowns sway a little in the wind (section 16: the landscape is never still).
  private readonly treeMat = windMaterial(0.35, 0.9);
  private readonly propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  private readonly wireMat = new THREE.LineBasicMaterial({ color: 0x2a2a28, transparent: true, opacity: 0.7 });
  private readonly baleGeo = baleGeometry();
  private readonly stackGeo = haystackGeometry();
  private readonly poleGeo = poleGeometry();
  /** Grass and flowers near the camera; tufts per chunk from the graphics level. */
  readonly grass: Grass;
  private houseMat: THREE.Material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  private readonly sliceBuildings: { x: number; y: number; ring: number[]; h?: number }[][] = [];

  constructor(env: PropsEnv) {
    this.env = env;
    this.grass = new Grass({ height: env.height, ground: (x, y) => this.groundAt(x, y, this.env.provinceAt(x, y)) });
    this.group.add(this.grass.group);
  }

  /** Use the textured house material (walls, windows, roof tiles), with files under `base`. */
  useHouseTextures(base: string): void {
    this.houseMat.dispose();
    this.houseMat = houseMaterial(base);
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
    this.grass.clear();
  }

  get count(): number {
    return this.cells.size;
  }

  /** Keep the cells within `radius` metres of the target built (two new cells per frame). */
  update(target: { x: number; y: number }, radius: number): void {
    this.frame++;
    this.grass.origin = this.origin;
    this.grass.season = this.season;
    this.grass.update(target);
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
    // Fruit trees grow in groups (orchard corners), not evenly over every garden.
    if (g === GROUND.yard) return valueNoise(x, y, 45, 96) < 0.5 ? null : r < 0.12 ? 1 : r < 0.2 ? 3 : null;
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
    // Only where a crop field meets something else, not between gardens and grass in the villages.
    const crop = (k: Ground) => k === GROUND.soil || k === GROUND.wheat || k === GROUND.green || k === GROUND.sunflower;
    if (!gap && n6.some((k) => k !== g && k !== GROUND.road && k !== GROUND.track && k !== GROUND.water && (crop(k) || crop(g)))) return r < 0.2 ? 1 : r < 0.55 ? 3 : null;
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
    const houses = this.buildings(x0, y0, wear, prov);
    if (houses) {
      const mesh = new THREE.Mesh(houses, this.houseMat);
      mesh.castShadow = this.shadows;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.farmProps(group, x0, y0, prov, wear);
    this.powerLines(group, x0, y0);
    group.position.set(-this.origin[0], -this.origin[1], 0);
    this.group.add(group);
    return { key: `${i},${j}`, group, used: this.frame };
  }

  /** Walls and roofs of all buildings whose centre is in the cell, as one mesh. */
  private buildings(x0: number, y0: number, wear: number, prov?: ProvinceInfo): THREE.BufferGeometry | null {
    this.indexSlices();
    const parts: THREE.BufferGeometry[] = [];
    const inCell = (x: number, y: number) => x >= x0 && x < x0 + CELL && y >= y0 && y < y0 + CELL;
    let fromSlice = false;
    for (const list of this.sliceBuildings)
      for (const b of list) {
        if (!inCell(b.x, b.y)) continue;
        fromSlice = true;
        const g = this.house(b.ring, b.h, wear, b.x, b.y, prov);
        if (g) parts.push(g);
        // A shed or summer kitchen behind most village houses.
        const area = ringArea(b.ring);
        if (area < 250 && hash01(Math.floor(b.x), Math.floor(b.y), 97) < 0.6) {
          const r = orientedRect(b.ring);
          const side = hash01(Math.floor(b.x), Math.floor(b.y), 98) < 0.5 ? -1 : 1;
          const off = r.w / 2 + 5 + 3 * hash01(Math.floor(b.x), 9, 99);
          const sx = r.cx - r.uy * side * off + r.ux * (hash01(Math.floor(b.y), 9, 100) - 0.5) * r.l;
          const sy = r.cy + r.ux * side * off + r.uy * (hash01(Math.floor(b.y), 9, 100) - 0.5) * r.l;
          const sw = 3 + 2 * hash01(Math.floor(b.x), 10, 101);
          const sd = 4 + 3 * hash01(Math.floor(b.x), 11, 102);
          const shed = this.house(rect(sx, sy, sd, sw, Math.atan2(r.uy, r.ux)), 2.6, wear, sx, sy);
          if (shed) parts.push(shed);
        }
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
          const g = this.house(ring, undefined, wear, x, y, this.env.provinceAt(x, y));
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
  private house(ring: number[], h: number | undefined, wear: number, cx: number, cy: number, prov?: ProvinceInfo): THREE.BufferGeometry | null {
    const m = ring.length / 2;
    if (m < 3) return null;
    const area = ringArea(ring);
    if (area < 6) return null;
    const ground = Math.min(...Array.from({ length: m }, (_, k) => this.env.height(ring[2 * k]!, ring[2 * k + 1]!))) - 0.5;
    const big = area > 400;
    const hsh = hash01(Math.floor(cx), Math.floor(cy), 81);
    // Damage in five steps with the province's wear (section 20): roofs go first, then walls.
    const damage = hsh * 100 < wear ? Math.min(4, Math.floor((wear / 100) * 5 * (0.5 + hsh))) : 0;
    let eaves = h ? Math.max(2.6, h * 0.75) : big ? 5 + 2 * hsh : 2.8 + 0.6 * hsh;
    if (damage >= 3) eaves *= 0.45 + 0.2 * hsh;
    const wall = new THREE.Color(big ? '#b4b0a4' : ['#e8e2d2', '#dcd2b8', '#f0ece2', '#c9bfa6', '#d9cfb4', '#c8d4d8', '#e4d6a8'][Math.floor(hsh * 7)]!);
    // Village roofs: clay tiles, grey fibre-cement sheets, green, brown or red metal.
    const rh = hash01(Math.floor(cx), 2, 82);
    const roofStyle = big ? ROOF_STYLE.metal : rh < 0.3 ? ROOF_STYLE.tiles : rh < 0.65 ? ROOF_STYLE.sheets : ROOF_STYLE.metal;
    const roofColor = big ? '#77797a' : roofStyle === ROOF_STYLE.tiles ? ['#a2533a', '#8e4a34', '#b0603f'][Math.floor(rh * 30) % 3]! : roofStyle === ROOF_STYLE.sheets ? ['#8f918c', '#7d807c', '#9a9a92'][Math.floor(rh * 30) % 3]! : ['#3f6a4e', '#6a4a3a', '#8a3a30', '#4a5a6a'][Math.floor(rh * 40) % 4]!;
    const roof = new THREE.Color(roofColor);
    if (damage >= 2) wall.multiplyScalar(0.7);
    if (damage >= 1) roof.multiplyScalar(0.6);
    const b = new HouseBuilder();
    if (!big && damage < 3) {
      // Small houses: walls and a gable roof with eaves on the footprint's oriented rectangle.
      const r = orientedRect(ring);
      const top = ground + 0.5 + eaves;
      const corner = (sl: number, sw: number): [number, number] => [r.cx + r.ux * sl * r.l * 0.5 - r.uy * sw * r.w * 0.5, r.cy + r.uy * sl * r.l * 0.5 + r.ux * sw * r.w * 0.5];
      const P = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
      for (let k = 0; k < 4; k++) {
        const [ax, ay] = P[k]!;
        const [bx, by] = P[(k + 1) % 4]!;
        const len = Math.hypot(bx - ax, by - ay);
        b.quad([ax, ay, ground], [bx, by, ground], [bx, by, top], [ax, ay, top], [0, 0], [len, 0], [len, top - ground], [0, top - ground], wall, HOUSE_KIND.wall, 0);
      }
      // Ridge along the long side; eaves 0.45 m out over the walls.
      const o = 0.45;
      const pitch = 0.5 + 0.25 * hash01(Math.floor(cx), 3, 83);
      const ridgeZ = top + r.w * 0.5 * pitch;
      const e = (sl: number, sw: number, z: number): [number, number, number] => {
        const ll = r.l * 0.5 + o;
        const ww = r.w * 0.5 + o;
        return [r.cx + r.ux * sl * ll - r.uy * sw * ww, r.cy + r.uy * sl * ll + r.ux * sw * ww, z];
      };
      const low = top - o * pitch;
      const slope = Math.hypot(r.w * 0.5 + o, ridgeZ - low);
      const L = r.l + 2 * o;
      for (const side of [-1, 1]) {
        const a = e(-1, side, low);
        const c = e(1, side, low);
        const ridgeA: [number, number, number] = [r.cx - r.ux * (r.l * 0.5 + o), r.cy - r.uy * (r.l * 0.5 + o), ridgeZ];
        const ridgeC: [number, number, number] = [r.cx + r.ux * (r.l * 0.5 + o), r.cy + r.uy * (r.l * 0.5 + o), ridgeZ];
        b.quad(ridgeA, ridgeC, c, a, [0, 0], [L, 0], [L, slope], [0, slope], roof, HOUSE_KIND.roof, roofStyle);
      }
      // Gable ends.
      for (const end of [-1, 1]) {
        const [ax, ay] = corner(end, -1);
        const [bx, by] = corner(end, 1);
        const mx = r.cx + r.ux * end * r.l * 0.5;
        const my = r.cy + r.uy * end * r.l * 0.5;
        b.tri([ax, ay, top], [bx, by, top], [mx, my, ridgeZ], [0, top - ground], [r.w, top - ground], [r.w / 2, ridgeZ - ground], wall, HOUSE_KIND.wall, 0);
      }
      this.fence(b, r, cx, cy, prov);
    } else {
      // Big buildings and ruins: walls on the footprint, a flat roof unless ruined.
      const pts: [number, number][] = [];
      for (let k = 0; k < m; k++) pts.push([ring[2 * k]!, ring[2 * k + 1]!]);
      let sa = 0;
      for (let k = 0; k < m; k++) sa += pts[k]![0] * pts[(k + 1) % m]![1] - pts[(k + 1) % m]![0] * pts[k]![1];
      if (sa < 0) pts.reverse();
      const top = ground + 0.5 + eaves;
      for (let k = 0; k < m; k++) {
        const [ax, ay] = pts[k]!;
        const [bx, by] = pts[(k + 1) % m]!;
        const len = Math.hypot(bx - ax, by - ay);
        b.quad([ax, ay, ground], [bx, by, ground], [bx, by, top], [ax, ay, top], [0, 0], [len, 0], [len, top - ground], [0, top - ground], wall, HOUSE_KIND.wall, 0);
      }
      if (damage < 3)
        for (let k = 1; k + 1 < m; k++) {
          const [x0, y0] = pts[0]!;
          const [x1, y1] = pts[k]!;
          const [x2, y2] = pts[k + 1]!;
          b.tri([x0, y0, top], [x1, y1, top], [x2, y2, top], [x0, y0], [x1, y1], [x2, y2], roof, HOUSE_KIND.roof, roofStyle);
        }
    }
    return b.geometry();
  }

  /**
   * Farm things on the land (section 16): round straw bales in groups on the stubble of the grain
   * fields from July to the autumn, and haystacks in the gardens.
   */
  private farmProps(group: THREE.Group, x0: number, y0: number, prov: ProvinceInfo | undefined, wear: number): void {
    if (this.season === 'winter' || this.season === 'mud') return;
    const bales: THREE.Matrix4[] = [];
    const stacks: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const step = 40;
    for (let y = y0; y < y0 + CELL; y += step)
      for (let x = x0; x < x0 + CELL; x += step) {
        const h = hash01(Math.floor(x), Math.floor(y), 111);
        const g = this.groundAt(x + step / 2, y + step / 2, prov);
        if (g === GROUND.wheat && h < 0.035) {
          // A row of bales left by the baler.
          const ang = hash01(Math.floor(x), 1, 112) * Math.PI;
          const n = 3 + Math.floor(6 * hash01(Math.floor(x), 2, 113));
          for (let k = 0; k < n; k++) {
            const bx = x + step / 2 + Math.cos(ang) * k * 9 + (hash01(k, Math.floor(x), 114) - 0.5) * 3;
            const by = y + step / 2 + Math.sin(ang) * k * 9 + (hash01(k, Math.floor(y), 115) - 0.5) * 3;
            if (this.groundAt(bx, by, prov) !== GROUND.wheat) continue;
            q.setFromAxisAngle(zAxis, ang + (hash01(k, 3, 116) - 0.5) * 0.8);
            m.compose(new THREE.Vector3(bx, by, this.env.height(bx, by) + 0.7), q, new THREE.Vector3(1, 1, 1));
            bales.push(m.clone());
          }
        } else if (g === GROUND.yard && h < 0.05 && hash01(Math.floor(x), Math.floor(y), 117) * 100 > wear) {
          const sx = x + step / 2;
          const sy = y + step / 2;
          const s = 0.8 + 0.5 * hash01(Math.floor(x), 4, 118);
          m.compose(new THREE.Vector3(sx, sy, this.env.height(sx, sy) - 0.2), q.setFromAxisAngle(zAxis, h * 40), new THREE.Vector3(s, s, s));
          stacks.push(m.clone());
        }
      }
    const add = (geo: THREE.BufferGeometry, list: THREE.Matrix4[]) => {
      if (!list.length) return;
      const mesh = new THREE.InstancedMesh(geo, this.propMat, list.length);
      list.forEach((mm, k) => mesh.setMatrixAt(k, mm));
      mesh.castShadow = this.shadows;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    };
    add(this.baleGeo, bales);
    add(this.stackGeo, stacks);
  }

  /**
   * Wooden power and telephone poles along the bigger roads of a slice, about 50 m apart and
   * 7 m to the side, with three sagging wires between them.
   */
  private powerLines(group: THREE.Group, x0: number, y0: number): void {
    const poles: THREE.Matrix4[] = [];
    const wires: number[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const inCell = (x: number, y: number) => x >= x0 && x < x0 + CELL && y >= y0 && y < y0 + CELL;
    for (const s of this.env.slices)
      for (const r of s.roads) {
        if (!['primary', 'secondary', 'tertiary', 'residential'].includes(r.c)) continue;
        const pts = r.l;
        let carry = 0;
        let prev: [number, number, number, number] | null = null;
        for (let k = 0; k + 3 < pts.length; k += 2) {
          const ax = s.origin[0] + pts[k]!;
          const ay = s.origin[1] + pts[k + 1]!;
          const bx = s.origin[0] + pts[k + 2]!;
          const by = s.origin[1] + pts[k + 3]!;
          const len = Math.hypot(bx - ax, by - ay);
          if (len < 0.1) continue;
          const ux = (bx - ax) / len;
          const uy = (by - ay) / len;
          for (let d = carry; d < len; d += 50) {
            const px = ax + ux * d - uy * 7;
            const py = ay + uy * d + ux * 7;
            const pz = this.env.height(px, py);
            const ang = Math.atan2(uy, ux);
            if (inCell(px, py)) {
              q.setFromAxisAngle(zAxis, ang);
              m.compose(new THREE.Vector3(px, py, pz - 0.3), q, new THREE.Vector3(1, 1, 1));
              poles.push(m.clone());
            }
            if (prev && (inCell(px, py) || inCell(prev[0], prev[1]))) {
              for (const off of [-0.7, 0, 0.7]) {
                const ox = -Math.sin(prev[3]) * off;
                const oy = Math.cos(prev[3]) * off;
                const ox2 = -Math.sin(ang) * off;
                const oy2 = Math.cos(ang) * off;
                const top0 = prev[2] + 8.1;
                const top1 = pz + 8.1;
                // Sag: a few straight pieces along a parabola, 0.8 m low in the middle.
                const N = 4;
                for (let t = 0; t < N; t++) {
                  const f0 = t / N;
                  const f1 = (t + 1) / N;
                  const at = (f: number) => [prev![0] + ox + (px + ox2 - prev![0] - ox) * f, prev![1] + oy + (py + oy2 - prev![1] - oy) * f, top0 + (top1 - top0) * f - 3.2 * f * (1 - f)];
                  wires.push(...at(f0), ...at(f1));
                }
              }
            }
            prev = [px, py, pz, ang];
            carry = d + 50 - len;
          }
          if (carry < 0) carry = 0;
        }
      }
    if (poles.length) {
      const mesh = new THREE.InstancedMesh(this.poleGeo, this.propMat, poles.length);
      poles.forEach((mm, k) => mesh.setMatrixAt(k, mm));
      mesh.castShadow = this.shadows;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    if (wires.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
      group.add(new THREE.LineSegments(g, this.wireMat));
    }
  }

  /**
   * A fence along the side of the plot that faces a road (section 16: village yards are fenced to
   * the street), with a gap for the gate. Boards, or metal sheets painted green or brown.
   */
  private fence(b: HouseBuilder, r: OrientedRect, cx: number, cy: number, prov?: ProvinceInfo): void {
    const sides: [number, number, number][] = [
      [-r.uy, r.ux, r.w],
      [r.uy, -r.ux, r.w],
      [r.ux, r.uy, r.l],
      [-r.ux, -r.uy, r.l],
    ];
    for (const [nx, ny, half] of sides) {
      // Is there a road within 6–16 m of this wall?
      let dist = 0;
      for (let d = 6; d <= 16; d += 2) {
        const g = this.groundAt(cx + nx * (half * 0.5 + d), cy + ny * (half * 0.5 + d), prov);
        if (g === GROUND.road || g === GROUND.track) {
          dist = d;
          break;
        }
      }
      if (!dist) continue;
      const off = half * 0.5 + dist - 2.5;
      // Along the fence: the plot is wider than the house.
      const tx = -ny;
      const ty = nx;
      const span = (nx * r.ux + ny * r.uy) ** 2 > 0.5 ? r.w : r.l;
      const along = span * 0.5 + 6;
      const hgt = 1.3 + 0.5 * hash01(Math.floor(cx), 4, 84);
      const metal = hash01(Math.floor(cx), 5, 85) < 0.4;
      const col = new THREE.Color(metal ? ['#3f5f46', '#5a4636', '#6a6e66'][Math.floor(hash01(Math.floor(cy), 6, 86) * 3)]! : ['#7a6448', '#8a7454', '#6a5a46'][Math.floor(hash01(Math.floor(cy), 7, 87) * 3)]!);
      const gate = (hash01(Math.floor(cx), 8, 88) - 0.5) * along;
      const segs: [number, number][] = [
        [-along, gate - 1.6],
        [gate + 1.6, along],
      ];
      for (const [s0, s1] of segs) {
        if (s1 - s0 < 0.5) continue;
        const ax = cx + nx * off + tx * s0;
        const ay = cy + ny * off + ty * s0;
        const bx = cx + nx * off + tx * s1;
        const by = cy + ny * off + ty * s1;
        const za = this.env.height(ax, ay) - 0.2;
        const zb = this.env.height(bx, by) - 0.2;
        b.quad([ax, ay, za], [bx, by, zb], [bx, by, zb + hgt + 0.2], [ax, ay, za + hgt + 0.2], [s0, 0], [s1, 0], [s1, hgt], [s0, hgt], col, HOUSE_KIND.fence, metal ? 1 : 0);
      }
      return;
    }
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

interface OrientedRect {
  cx: number;
  cy: number;
  /** Unit vector along the long side. */
  ux: number;
  uy: number;
  /** Length and width in metres. */
  l: number;
  w: number;
}

/** The rectangle around a footprint, turned along its longest edge. */
function orientedRect(ring: readonly number[]): OrientedRect {
  const m = ring.length / 2;
  let best = -1;
  let ux = 1;
  let uy = 0;
  for (let k = 0; k < m; k++) {
    const dx = ring[2 * ((k + 1) % m)]! - ring[2 * k]!;
    const dy = ring[2 * ((k + 1) % m) + 1]! - ring[2 * k + 1]!;
    const len = Math.hypot(dx, dy);
    if (len > best) {
      best = len;
      ux = dx / len;
      uy = dy / len;
    }
  }
  let a0 = Infinity;
  let a1 = -Infinity;
  let b0 = Infinity;
  let b1 = -Infinity;
  for (let k = 0; k < m; k++) {
    const x = ring[2 * k]!;
    const y = ring[2 * k + 1]!;
    const a = x * ux + y * uy;
    const c = -x * uy + y * ux;
    a0 = Math.min(a0, a);
    a1 = Math.max(a1, a);
    b0 = Math.min(b0, c);
    b1 = Math.max(b1, c);
  }
  const am = (a0 + a1) / 2;
  const bm = (b0 + b1) / 2;
  const cx = am * ux - bm * uy;
  const cy = am * uy + bm * ux;
  let l = a1 - a0;
  let w = b1 - b0;
  if (w > l) {
    [l, w] = [w, l];
    [ux, uy] = [-uy, ux];
  }
  return { cx, cy, ux, uy, l, w };
}

type V3 = readonly [number, number, number];
type V2 = readonly [number, number];

/** Collects flat-shaded triangles with colour, surface metres (uvm) and material kind (mat). */
class HouseBuilder {
  private readonly pos: number[] = [];
  private readonly col: number[] = [];
  private readonly uvm: number[] = [];
  private readonly mat: number[] = [];

  tri(a: V3, b: V3, c: V3, ua: V2, ub: V2, uc: V2, color: THREE.Color, kind: number, style: number): void {
    this.pos.push(...a, ...b, ...c);
    this.uvm.push(...ua, ...ub, ...uc);
    for (let i = 0; i < 3; i++) {
      this.col.push(color.r, color.g, color.b);
      this.mat.push(kind, style);
    }
  }

  quad(a: V3, b: V3, c: V3, d: V3, ua: V2, ub: V2, uc: V2, ud: V2, color: THREE.Color, kind: number, style: number): void {
    this.tri(a, b, c, ua, ub, uc, color, kind, style);
    this.tri(a, c, d, ua, uc, ud, color, kind, style);
  }

  geometry(): THREE.BufferGeometry | null {
    if (!this.pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uvm', new THREE.Float32BufferAttribute(this.uvm, 2));
    g.setAttribute('mat', new THREE.Float32BufferAttribute(this.mat, 2));
    g.computeVertexNormals();
    return g;
  }
}

/** Adds the wind attribute `bend`: 0 below `from` metres, rising to 1 at `to` (trunks stay put). */
function withBend(g: THREE.BufferGeometry, from: number, to: number): THREE.BufferGeometry {
  const pos = g.getAttribute('position');
  const bend = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getZ(i) - from) / (to - from)));
    bend[i] = t * t;
  }
  g.setAttribute('bend', new THREE.BufferAttribute(bend, 1));
  return g;
}
