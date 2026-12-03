// Battles, bridges and battle plans on the map (phase 3). Battles get a crossed-swords marker
// with the attacker's control, bridges a small mark coloured by condition, and plans a front
// line and an offensive arrow. Reads the world snapshot from the worker; never changes state.

import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { MapData } from '../sim/mapTypes';
import type { BridgeView, WorldSnapshot } from '../worker/protocol';
import { COLORS } from './palette';

export interface OverlayOptions {
  onBattleClick: (provinceId: string) => void;
  bridgeTitle: (b: BridgeView) => string;
}

/** Bridges show when the view is narrower than this (km). */
const BRIDGES_BELOW_KM = 900;

const SWORDS =
  '<svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">' +
  '<g stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
  '<path d="M-6 -6L6 6M6 -6L-6 6"/><path d="M-7 1L-1 7M7 1L1 7" stroke-width="1.6"/></g></svg>';

const BRIDGE =
  '<svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true">' +
  '<path d="M1 2H13M1 8H13M3 2V8M11 2V8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';

type Pt = [number, number];

export class OverlayLayer {
  private readonly group = new THREE.Group();
  private readonly centers = new Map<string, Pt>();
  private readonly opts: OverlayOptions;
  private readonly battles = new Map<string, CSS2DObject>();
  private readonly bridges = new Map<string, CSS2DObject>();
  private readonly materials: LineMaterial[] = [];
  private readonly planFront: LineSegments2;
  private readonly planArrow: LineSegments2;
  private readonly draftFront: LineSegments2;
  private readonly draftArrow: LineSegments2;
  private heads: CSS2DObject[] = [];
  private world: WorldSnapshot | null = null;
  private playerSide: 'UA' | 'RU' = 'UA';
  private draft: { front: string[]; arrow: string[] } | null = null;
  private bridgesVisible = false;

  constructor(scene: THREE.Scene, map: MapData, opts: OverlayOptions) {
    this.opts = opts;
    for (const p of map.provinces) this.centers.set(p.id, p.center);
    this.group.renderOrder = 15;
    scene.add(this.group);
    this.planFront = this.lines(COLORS.ukraine, 5, 0.85, false);
    this.planArrow = this.lines(COLORS.ukraine, 4, 0.9, false);
    this.draftFront = this.lines(COLORS.brass, 5, 0.95, true);
    this.draftArrow = this.lines(COLORS.brass, 4, 0.95, true);
  }

  private lines(color: string, px: number, opacity: number, dashed: boolean): LineSegments2 {
    const mat = new LineMaterial({ color, linewidth: px, transparent: true, opacity, dashed, worldUnits: false });
    mat.depthTest = false;
    this.materials.push(mat);
    const l = new LineSegments2(new LineSegmentsGeometry(), mat);
    l.renderOrder = 16;
    l.frustumCulled = false;
    l.visible = false;
    this.group.add(l);
    return l;
  }

  setResolution(w: number, h: number, unitsPerPx: number, viewKm: number): void {
    for (const m of this.materials) {
      m.resolution.set(w, h);
      m.dashSize = 10 * unitsPerPx;
      m.gapSize = 6 * unitsPerPx;
    }
    const show = viewKm < BRIDGES_BELOW_KM;
    if (show !== this.bridgesVisible) {
      this.bridgesVisible = show;
      for (const o of this.bridges.values()) o.visible = show;
    }
  }

  setWorld(world: WorldSnapshot, playerSide: 'UA' | 'RU'): void {
    this.world = world;
    this.playerSide = playerSide;
    this.updateBattles(world);
    this.updateBridges(world.bridges);
    this.updatePlans();
  }

  setDraft(draft: { front: string[]; arrow: string[] } | null): void {
    this.draft = draft;
    this.updatePlans();
  }

  /** Re-read titles (after a language change). */
  refreshLabels(): void {
    if (this.world) for (const b of this.world.bridges) {
      const o = this.bridges.get(b.id);
      if (o) o.element.title = this.opts.bridgeTitle(b);
    }
  }

  private updateBattles(world: WorldSnapshot): void {
    const seen = new Set<string>();
    for (const b of world.battles) {
      seen.add(b.province);
      let obj = this.battles.get(b.province);
      if (!obj) {
        const el = document.createElement('div');
        el.className = 'battle-marker';
        el.innerHTML = `${SWORDS}<span class="pct"></span>`;
        el.addEventListener('pointerdown', (e) => e.stopPropagation());
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.opts.onBattleClick(b.province);
        });
        obj = new CSS2DObject(el);
        obj.center.set(-0.5, 1.4); // up and to the right of the unit plates
        const c = this.centers.get(b.province);
        if (c) obj.position.set(c[0], c[1], 4);
        this.group.add(obj);
        this.battles.set(b.province, obj);
      }
      const el = obj.element;
      el.className = `battle-marker side-${b.attacker}`;
      (el.querySelector('.pct') as HTMLElement).textContent = `${b.controlPct} %`;
    }
    for (const [pid, obj] of this.battles)
      if (!seen.has(pid)) {
        this.group.remove(obj);
        obj.element.remove();
        this.battles.delete(pid);
      }
  }

  private updateBridges(list: BridgeView[]): void {
    for (const b of list) {
      let obj = this.bridges.get(b.id);
      if (!obj) {
        const el = document.createElement('div');
        el.innerHTML = BRIDGE;
        obj = new CSS2DObject(el);
        obj.center.set(0.5, 0.5);
        obj.position.set(b.x, b.y, 3);
        obj.visible = this.bridgesVisible;
        this.group.add(obj);
        this.bridges.set(b.id, obj);
      }
      const state = b.condition <= 0 ? 'down' : b.condition < 50 ? 'damaged' : 'ok';
      obj.element.className = `bridge-marker ${state} ${b.kind}`;
      obj.element.title = this.opts.bridgeTitle(b);
    }
  }

  private path(ids: string[]): Pt[] {
    return ids.map((id) => this.centers.get(id)).filter((p): p is Pt => !!p);
  }

  /** The arrow starts at the front province nearest its first province. */
  private arrowPath(front: string[], arrow: string[]): Pt[] {
    const pts = this.path(arrow);
    if (!pts.length) return [];
    const f = this.path(front);
    if (f.length) {
      const first = pts[0]!;
      const d = (p: Pt) => (p[0] - first[0]) ** 2 + (p[1] - first[1]) ** 2;
      pts.unshift(f.reduce((m, p) => (d(p) < d(m) ? p : m)));
    }
    return pts;
  }

  private updatePlans(): void {
    for (const o of this.heads) {
      this.group.remove(o);
      o.element.remove();
    }
    this.heads = [];
    const color = this.playerSide === 'UA' ? COLORS.ukraine : COLORS.russia;
    (this.planFront.material as LineMaterial).color.set(color);
    (this.planArrow.material as LineMaterial).color.set(color);
    const front: number[] = [];
    const arrow: number[] = [];
    for (const p of this.world?.plans ?? []) {
      push(front, this.path(p.front));
      const a = this.arrowPath(p.front, p.arrow);
      push(arrow, a);
      if (a.length >= 2) this.addHead(a, color, p.executing);
    }
    set(this.planFront, front);
    set(this.planArrow, arrow);
    const df: number[] = [];
    const da: number[] = [];
    if (this.draft) {
      push(df, this.path(this.draft.front));
      const a = this.arrowPath(this.draft.front, this.draft.arrow);
      push(da, a);
      if (a.length >= 2) this.addHead(a, COLORS.brass, false);
      // A single front province still gets a mark.
      if (this.draft.front.length === 1) this.addDot(this.path(this.draft.front)[0]!);
    }
    set(this.draftFront, df);
    set(this.draftArrow, da);
  }

  private addHead(pts: Pt[], color: string, executing: boolean): void {
    const end = pts[pts.length - 1]!;
    const prev = pts[pts.length - 2]!;
    const angle = (Math.atan2(-(end[1] - prev[1]), end[0] - prev[0]) * 180) / Math.PI;
    const el = document.createElement('div');
    el.className = executing ? 'plan-head executing' : 'plan-head';
    el.innerHTML =
      `<svg width="26" height="26" viewBox="-13 -13 26 26" style="transform: rotate(${angle.toFixed(1)}deg)">` +
      `<path d="M-8 -9 L9 0 L-8 9 Z" fill="${color}" stroke="${COLORS.frontLight}" stroke-width="1.2"/></svg>`;
    const obj = new CSS2DObject(el);
    obj.position.set(end[0], end[1], 4);
    obj.center.set(0.5, 0.5);
    this.group.add(obj);
    this.heads.push(obj);
  }

  private addDot(p: Pt): void {
    const el = document.createElement('div');
    el.className = 'plan-dot';
    const obj = new CSS2DObject(el);
    obj.position.set(p[0], p[1], 4);
    obj.center.set(0.5, 0.5);
    this.group.add(obj);
    this.heads.push(obj);
  }

  dispose(): void {
    for (const o of [...this.battles.values(), ...this.bridges.values(), ...this.heads]) o.element.remove();
    for (const m of this.materials) m.dispose();
  }
}

function push(out: number[], pts: Pt[]): void {
  for (let i = 0; i + 1 < pts.length; i++) out.push(pts[i]![0], pts[i]![1], 1, pts[i + 1]![0], pts[i + 1]![1], 1);
}

function set(line: LineSegments2, segs: number[]): void {
  line.geometry.dispose();
  const g = new LineSegmentsGeometry();
  if (segs.length) g.setPositions(segs);
  line.geometry = g;
  if (segs.length) line.computeLineDistances();
  line.visible = segs.length > 0;
}
