// Figures below the formation plates (docs/kamp.md, sections 2 and 3), placeholder graphics.
//
// - Tactical zoom (from level 2.4, about 150 km): one figure per battalion on its anchor point.
// - Close zoom (from level 3.4, about 30 km): two to four company figures per battalion; tank battalions as
//   single vehicles.
// When the player zooms in, the formation splits: the figures glide out from the formation to
// their places; zooming out they glide back. On the march the battalions follow the leg as a
// column, along a main road crossing where there is one, exactly as far as the simulation has
// come; in the drone zone the column spreads out into small groups with gaps.
// The player can drag a battalion of their own to another anchor in the same province.
// Reads unit snapshots from the worker; never changes game state.

import * as THREE from 'three';
import type { MapData, MapProvince } from '../sim/mapTypes';
import type { UnitView } from '../worker/protocol';
import { anchorPosition, listAnchors } from './anchorPos';
import { makeShapeMesh, rgba, SHAPE, type RGBA } from './BattleFxLayer';
import { COLORS } from './palette';
import { figureDetail } from './zoom';

const MAX = 6000;
const SPLIT_MS = 450;

const SIDE: Record<'UA' | 'RU', RGBA> = { UA: rgba(COLORS.ukraine), RU: rgba(COLORS.russia) };
const EDGE = rgba(COLORS.ink);
const LIGHT = rgba(COLORS.frontLight);

/** Companies shown per battalion at close zoom, by unit type. */
const COMPANIES: Record<string, number> = { mech: 3, tank: 3, infantry: 3, air_assault: 3, marines: 3, artillery: 3, territorial: 2, special: 2, engineer: 2 };

export interface Figure {
  unitId: string;
  battalion: number;
  x: number;
  y: number;
}

export class FigureLayer {
  private readonly mesh: THREE.InstancedMesh;
  private readonly colorAttr: THREE.InstancedBufferAttribute;
  private readonly shapeAttr: THREE.InstancedBufferAttribute;
  private readonly anchorMesh: THREE.InstancedMesh;
  private readonly aColorAttr: THREE.InstancedBufferAttribute;
  private readonly aShapeAttr: THREE.InstancedBufferAttribute;
  private readonly map: MapData;
  private readonly index = new Map<string, number>();
  private units: UnitView[] = [];
  private playerSide: 'UA' | 'RU' = 'UA';
  /** Province owners (0 UA, 1 RU) for the drone zone. */
  private owner: Uint8Array | null = null;
  private level = 0;
  private splitFrom = 0;
  private splitStart = 0;
  private kmView = 1000;
  private unitsPerPx = 1;
  private figures: Figure[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private dirty = true;
  /** The battalion being dragged, and where it is now. */
  private drag: { unitId: string; battalion: number; province: string; x: number; y: number } | null = null;

  constructor(scene: THREE.Scene, map: MapData) {
    this.map = map;
    map.provinces.forEach((p, i) => this.index.set(p.id, i));
    const a = makeShapeMesh(scene, 400, 17);
    this.anchorMesh = a.mesh;
    this.aColorAttr = a.color;
    this.aShapeAttr = a.shape;
    const f = makeShapeMesh(scene, MAX, 18);
    this.mesh = f.mesh;
    this.colorAttr = f.color;
    this.shapeAttr = f.shape;
  }

  private prov(id: string): MapProvince | undefined {
    const i = this.index.get(id);
    return i === undefined ? undefined : this.map.provinces[i];
  }

  setUnits(units: UnitView[], playerSide: 'UA' | 'RU'): void {
    this.units = units;
    this.playerSide = playerSide;
    this.dirty = true;
  }

  setOwners(owner: Uint8Array): void {
    this.owner = owner;
    this.dirty = true;
  }

  /** Figure detail from the zoom level: 0 formations only, 1 battalions, 2 companies. */
  setView(km: number, unitsPerPx: number, now: number, zoom: number): void {
    const level = figureDetail(zoom);
    if (level !== this.level) {
      // Glide out (or back) from where the figures were.
      this.splitFrom = this.level;
      this.splitStart = now;
      this.level = level;
    }
    this.kmView = km;
    this.unitsPerPx = unitsPerPx;
    this.dirty = true;
  }

  get detail(): number {
    return this.level;
  }

  /** Whether a leg runs in the drone zone: either end touches a province of the other side. */
  private inDroneZone(u: UnitView): boolean {
    if (!this.owner) return false;
    const enemy = u.side === 'UA' ? 1 : 0;
    const near = (id: string | null) => {
      const p = id ? this.prov(id) : undefined;
      return !!p && p.neighbors.some((n) => this.owner![this.index.get(n.id) ?? -1] === enemy);
    };
    return near(u.province) || near(u.legTo);
  }

  /** The leg as a polyline: centre, the crossing (a junction near the border if there is one), centre. */
  private legLine(from: MapProvince, to: MapProvince): [number, number][] {
    const out: [number, number][] = [[from.center[0], from.center[1]]];
    const mid = (p: MapProvince, n: string) => {
      const f = p.anchors?.front[n];
      return f && f.length ? f[f.length >> 1]! : undefined;
    };
    const a = mid(from, to.id);
    const b = mid(to, from.id);
    const km = this.map.coordUnitsPerKm;
    if (a) {
      // Prefer a main road crossing within 6 km of the middle of the border.
      const j = from.anchors?.junctions.find((x) => Math.hypot(x.x - a[0], x.y - a[1]) < 6 * km);
      out.push(j ? [j.x, j.y] : [a[0], a[1]]);
    }
    if (b) out.push([b[0], b[1]]);
    out.push([to.center[0], to.center[1]]);
    return out;
  }

  private static along(line: [number, number][], d: number): [number, number, number] {
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1]!;
      const [bx, by] = line[i]!;
      const s = Math.hypot(bx - ax, by - ay);
      if (d <= s || i === line.length - 1) {
        const t = s ? Math.max(0, Math.min(1, d / s)) : 0;
        return [ax + (bx - ax) * t, ay + (by - ay) * t, Math.atan2(by - ay, bx - ax)];
      }
      d -= s;
    }
    return [line[0]![0], line[0]![1], 0];
  }

  /** Formation position the plates use (province centre or along the leg). */
  private formationPos(u: UnitView): [number, number] {
    const a = this.prov(u.province)!;
    if (!u.legTo) return [a.center[0], a.center[1]];
    const b = this.prov(u.legTo)!;
    const t = u.legProgress / 1000;
    return [a.center[0] + (b.center[0] - a.center[0]) * t, a.center[1] + (b.center[1] - a.center[1]) * t];
  }

  /** Battalion positions of a unit: anchors at rest, a column on the march. */
  battalionPositions(u: UnitView): [number, number][] {
    const p = this.prov(u.province);
    if (!p) return [];
    const n = Math.max(1, u.slots.length || 1);
    if (u.legTo) {
      const q = this.prov(u.legTo);
      if (!q) return [];
      const line = this.legLine(p, q);
      let len = 0;
      for (let i = 1; i < line.length; i++) len += Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]);
      const head = (u.legProgress / 1000) * len;
      const km = this.map.coordUnitsPerKm;
      const spread = this.inDroneZone(u);
      const gap = (spread ? 1.6 : 0.6) * km;
      const out: [number, number][] = [];
      const count = Math.max(1, u.battalions || n);
      for (let i = 0; i < count; i++) {
        const [x, y, ang] = FigureLayer.along(line, Math.max(0, head - i * gap));
        // In the drone zone the groups also step off the road a little, alternating sides.
        const off = spread ? (i % 2 ? 1 : -1) * 0.35 * km : 0;
        out.push([x - Math.sin(ang) * off, y + Math.cos(ang) * off]);
      }
      return out;
    }
    if (!u.slots.length) return [[p.center[0], p.center[1]]];
    return u.slots.map((a) => anchorPosition(p, a));
  }

  /** One battalion's position, for tracers from a unit (salt picks the battalion). */
  positionOf(unitId: string, salt: number): [number, number] | undefined {
    const u = this.units.find((x) => x.id === unitId);
    if (!u) return undefined;
    const pos = this.battalionPositions(u);
    return pos.length ? pos[Math.abs(salt) % pos.length] : undefined;
  }

  sideOf(unitId: string | null): 0 | 1 | 2 {
    if (!unitId) return 2;
    const u = this.units.find((x) => x.id === unitId);
    return u ? (u.side === 'UA' ? 0 : 1) : 2;
  }

  /** The own battalion figure nearest a point within `maxDist` map units. */
  pick(x: number, y: number, maxDist: number): Figure | null {
    let best: Figure | null = null;
    let bd = maxDist;
    for (const f of this.figures) {
      const u = this.units.find((v) => v.id === f.unitId);
      if (!u || u.side !== this.playerSide || u.legTo || u.target) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }

  startDrag(f: Figure): void {
    const u = this.units.find((v) => v.id === f.unitId);
    if (!u) return;
    this.drag = { unitId: f.unitId, battalion: f.battalion, province: u.province, x: f.x, y: f.y };
    this.dirty = true;
  }

  moveDrag(x: number, y: number): void {
    if (!this.drag) return;
    this.drag.x = x;
    this.drag.y = y;
    this.dirty = true;
  }

  /** End a drag: the anchor in the same province nearest the drop point, or null. */
  endDrag(): { unitId: string; battalion: number; anchor: string } | null {
    const d = this.drag;
    this.drag = null;
    this.dirty = true;
    if (!d) return null;
    const p = this.prov(d.province);
    if (!p) return null;
    let best: string | null = null;
    let bd = 3 * this.map.coordUnitsPerKm;
    for (const a of listAnchors(p)) {
      const dist = Math.hypot(a.x - d.x, a.y - d.y);
      if (dist < bd) {
        bd = dist;
        best = a.id;
      }
    }
    return best ? { unitId: d.unitId, battalion: d.battalion, anchor: best } : null;
  }

  get dragging(): boolean {
    return !!this.drag;
  }

  /** Rebuild the instances. Cheap enough to run every frame while the split animation runs. */
  /** Hidden on levels 4 and 5, where the close view draws every soldier and vehicle. */
  setHidden(hidden: boolean): void {
    this.mesh.visible = !hidden;
    this.anchorMesh.visible = !hidden;
  }

  update(now: number, view: readonly [number, number, number, number]): void {
    const animating = now - this.splitStart < SPLIT_MS;
    if (!this.dirty && !animating) return;
    this.dirty = animating;
    const shown = Math.max(this.level, animating ? this.splitFrom : 0);
    this.figures = [];
    let n = 0;
    const px = this.unitsPerPx;
    const put = (x: number, y: number, size: number, color: RGBA, alpha: number, shape: number, angle = 0) => {
      if (n >= MAX) return;
      this.q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), angle);
      this.m.compose(this.v.set(x, y, 2), this.q, this.s.set(size, size, 1));
      this.mesh.setMatrixAt(n, this.m);
      this.colorAttr.setXYZW(n, color[0], color[1], color[2], color[3] * alpha);
      this.shapeAttr.setX(n, shape);
      n++;
    };
    if (shown > 0) {
      // 0 → 1 as the figures glide out; 1 → 0 as they glide back in.
      let k = animating ? Math.min(1, (now - this.splitStart) / SPLIT_MS) : 1;
      k = k * k * (3 - 2 * k);
      const out = this.level >= this.splitFrom;
      const t = out ? k : 1 - k;
      const margin = 5 * this.map.coordUnitsPerKm;
      const [x0, y0, x1, y1] = view;
      for (const u of this.units) {
        const home = this.formationPos(u);
        if (home[0] < x0 - margin * 6 || home[0] > x1 + margin * 6 || home[1] < y0 - margin * 6 || home[1] > y1 + margin * 6) continue;
        const pos = this.battalionPositions(u);
        const detected = u.intel === 'detected';
        const color = SIDE[u.side];
        const alpha = detected ? 0.55 : 1;
        const bnSize = 13 * px;
        pos.forEach((p, i) => {
          let x = home[0] + (p[0] - home[0]) * t;
          let y = home[1] + (p[1] - home[1]) * t;
          if (this.drag && this.drag.unitId === u.id && this.drag.battalion === i) {
            x = this.drag.x;
            y = this.drag.y;
          }
          this.figures.push({ unitId: u.id, battalion: i, x, y });
          const close = shown >= 2 && !detected;
          if (!close) {
            put(x, y, bnSize + 2 * px, EDGE, alpha, SHAPE.square);
            put(x, y, bnSize, color, alpha, SHAPE.square);
            if (!detected) this.glyph(put, u, x, y, bnSize);
            return;
          }
          // Companies (or single vehicles for tanks) in a small cluster around the anchor.
          const c = COMPANIES[u.type] ?? 2;
          const r = (u.legTo ? 0.25 : 0.5) * this.map.coordUnitsPerKm;
          for (let j = 0; j < c; j++) {
            const ang = (j / c) * 6.283 + (i * 1.7 + u.id.length * 0.37);
            const cx = x + Math.cos(ang) * r * (j === 0 && !u.legTo ? 0 : 1);
            const cy = y + Math.sin(ang) * r * (j === 0 && !u.legTo ? 0 : 1);
            const s = 8 * px;
            put(cx, cy, s + 2 * px, EDGE, alpha, SHAPE.square);
            put(cx, cy, s, color, alpha, u.type === 'tank' ? SHAPE.disc : SHAPE.square);
          }
          // A small staff mark at the anchor itself.
          put(x, y + 9 * px, 4 * px, LIGHT, alpha, SHAPE.disc);
        });
      }
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.colorAttr.needsUpdate = true;
    this.shapeAttr.needsUpdate = true;
    this.updateAnchorDots();
  }

  /** An inner mark by type: ring for mechanised, disc for tanks and artillery, small square for infantry. */
  private glyph(put: (x: number, y: number, s: number, c: RGBA, a: number, shape: number) => void, u: UnitView, x: number, y: number, size: number): void {
    if (u.type === 'mech') put(x, y, size * 0.7, LIGHT, 1, SHAPE.ring);
    else if (u.type === 'tank') put(x, y, size * 0.55, LIGHT, 1, SHAPE.ring);
    else if (u.type === 'artillery') put(x, y, size * 0.35, LIGHT, 1, SHAPE.disc);
    else put(x, y, size * 0.35, LIGHT, 0.85, SHAPE.square);
  }

  /** While dragging: the anchors of the province as small rings, strongpoints in brass. */
  private updateAnchorDots(): void {
    let n = 0;
    if (this.drag) {
      const p = this.prov(this.drag.province);
      const px = this.unitsPerPx;
      for (const a of p ? listAnchors(p) : []) {
        if (n >= 400) break;
        const color = a.kind === 'strongpoint' ? rgba(COLORS.brass) : a.kind === 'front' ? rgba(COLORS.ink) : rgba(COLORS.inkMuted);
        this.m.compose(this.v.set(a.x, a.y, 1.8), this.q.identity(), this.s.set(10 * px, 10 * px, 1));
        this.anchorMesh.setMatrixAt(n, this.m);
        this.aColorAttr.setXYZW(n, color[0], color[1], color[2], 0.9);
        this.aShapeAttr.setX(n, SHAPE.ring);
        n++;
      }
    }
    this.anchorMesh.count = n;
    this.anchorMesh.instanceMatrix.needsUpdate = true;
    this.aColorAttr.needsUpdate = true;
    this.aShapeAttr.needsUpdate = true;
  }

  /** Figures drawn this frame (for the performance check). */
  count(): number {
    return this.figures.length;
  }

  get viewKm(): number {
    return this.kmView;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.anchorMesh.geometry.dispose();
  }
}
