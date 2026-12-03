// Units on the map: plates with APP-6 symbols, stacks with a count, move routes as pencil
// arrows with the arrival time, and the route preview while the right button is held.
// Reads unit snapshots from the worker; never changes game state.

import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { MapData } from '../sim/mapTypes';
import type { RouteView, UnitView } from '../worker/protocol';
import { COLORS } from './palette';
import { plateSvg } from './unitSymbols';

export interface UnitLayerOptions {
  /** Left click on a plate: the units in the stack, and whether Shift was held. */
  onPlateClick: (unitIds: string[], additive: boolean) => void;
  onPlateDoubleClick: (unitId: string) => void;
  /** Tooltip text for a stack. */
  tooltip: (units: UnitView[]) => string;
  /** Text for an arrival time in hours. */
  etaLabel: (hours: number) => string;
  /** Other buttons and the wheel on a plate go to the map as if the plate were not there. */
  forwardPointer: (e: PointerEvent) => void;
  forwardWheel: (e: WheelEvent) => void;
}

interface Stack {
  key: string;
  units: UnitView[];
  x: number;
  y: number;
  obj: CSS2DObject;
  html: string;
}

export class UnitLayer {
  private readonly group = new THREE.Group();
  private readonly map: MapData;
  private readonly index = new Map<string, number>();
  private readonly opts: UnitLayerOptions;
  private units: UnitView[] = [];
  private playerSide: 'UA' | 'RU' = 'UA';
  private selection = new Set<string>();
  private stacks = new Map<string, Stack>();
  private readonly routeLines: LineSegments2;
  private readonly selectedRouteLines: LineSegments2;
  private readonly previewLines: LineSegments2;
  private readonly materials: LineMaterial[] = [];
  private arrowObjs: CSS2DObject[] = [];
  private preview: { routes: RouteView[]; target: string } | null = null;
  /** World positions of every unit, for box selection. */
  private positions = new Map<string, [number, number]>();
  visible = true;

  constructor(scene: THREE.Scene, map: MapData, opts: UnitLayerOptions) {
    this.map = map;
    this.opts = opts;
    map.provinces.forEach((p, i) => this.index.set(p.id, i));
    this.group.renderOrder = 20;
    scene.add(this.group);
    this.routeLines = this.lines(COLORS.inkMuted, 1.6, 0.55, false);
    this.selectedRouteLines = this.lines(COLORS.ink, 2.4, 0.95, false);
    this.previewLines = this.lines(COLORS.brass, 3, 1, true);
  }

  private lines(color: string, px: number, opacity: number, dashed: boolean): LineSegments2 {
    const mat = new LineMaterial({ color, linewidth: px, transparent: true, opacity, dashed, dashSize: 6, gapSize: 4, worldUnits: false });
    mat.depthTest = false;
    this.materials.push(mat);
    const l = new LineSegments2(new LineSegmentsGeometry(), mat);
    l.renderOrder = 18;
    l.frustumCulled = false;
    this.group.add(l);
    return l;
  }

  setResolution(w: number, h: number, unitsPerPx: number): void {
    for (const m of this.materials) {
      m.resolution.set(w, h);
      // Dashes are in world units for dashed LineMaterial; keep them about 8 px on screen.
      m.dashSize = 8 * unitsPerPx;
      m.gapSize = 5 * unitsPerPx;
    }
  }

  setUnits(units: UnitView[], playerSide: 'UA' | 'RU'): void {
    this.units = units;
    this.playerSide = playerSide;
    this.rebuild();
  }

  setSelection(ids: ReadonlySet<string>): void {
    this.selection = new Set(ids);
    this.rebuild();
  }

  setPreview(preview: { routes: RouteView[]; target: string } | null): void {
    this.preview = preview;
    this.rebuildRoutes();
  }

  setVisible(v: boolean): void {
    this.visible = v;
    this.group.visible = v;
  }

  /** Own units whose position lies inside the world rectangle. */
  unitsInRect(x0: number, y0: number, x1: number, y1: number): string[] {
    const [ax, bx] = x0 < x1 ? [x0, x1] : [x1, x0];
    const [ay, by] = y0 < y1 ? [y0, y1] : [y1, y0];
    return this.units
      .filter((u) => u.side === this.playerSide)
      .filter((u) => {
        const p = this.positions.get(u.id);
        return p && p[0] >= ax && p[0] <= bx && p[1] >= ay && p[1] <= by;
      })
      .map((u) => u.id);
  }

  /** Units of a template inside the world rectangle (double click selects all of a kind on screen). */
  unitsOfTemplateInRect(template: string, x0: number, y0: number, x1: number, y1: number): string[] {
    const inRect = new Set(this.unitsInRect(x0, y0, x1, y1));
    return this.units.filter((u) => u.template === template && inRect.has(u.id)).map((u) => u.id);
  }

  positionOf(id: string): [number, number] | undefined {
    return this.positions.get(id);
  }

  centerOf(provinceId: string): [number, number] | undefined {
    const i = this.index.get(provinceId);
    return i === undefined ? undefined : this.map.provinces[i]!.center;
  }

  private unitPosition(u: UnitView): [number, number] {
    const a = this.centerOf(u.province)!;
    if (!u.legTo) return a;
    const b = this.centerOf(u.legTo)!;
    const t = u.legProgress / 1000;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  private rebuild(): void {
    this.positions.clear();
    const groups = new Map<string, UnitView[]>();
    for (const u of this.units) {
      const pos = this.unitPosition(u);
      this.positions.set(u.id, pos);
      // Units standing in a province stack per side; moving units stack per leg and 5 % of progress.
      const key = u.legTo
        ? `m:${u.side}:${u.province}>${u.legTo}:${Math.round(u.legProgress / 50)}`
        : `p:${u.side}:${u.province}`;
      let g = groups.get(key);
      if (!g) groups.set(key, (g = []));
      g.push(u);
    }
    const seen = new Set<string>();
    for (const [key, units] of groups) {
      seen.add(key);
      const first = units[0]!;
      const pos = this.positions.get(first.id)!;
      let stack = this.stacks.get(key);
      if (!stack) {
        stack = this.createStack(key);
        this.stacks.set(key, stack);
      }
      stack.units = units;
      stack.x = pos[0];
      stack.y = pos[1];
      stack.obj.position.set(pos[0], pos[1], 2);
      // The biggest formation shows its symbol; bars show the stack average.
      const lead = [...units].sort((a, b) => b.menFull - a.menFull || (a.id < b.id ? -1 : 1))[0]!;
      const strength = Math.round(units.reduce((s, u) => s + u.manning, 0) / units.length);
      const org = Math.round(units.reduce((s, u) => s + u.org, 0) / units.length);
      const selected = units.filter((u) => this.selection.has(u.id)).length;
      const html = plateSvg({
        side: first.side,
        own: first.side === this.playerSide,
        symbol: lead.symbol,
        echelon: lead.echelon,
        count: units.length,
        strength,
        org,
        selected,
        moving: !!first.legTo || !!first.target,
        dug: units.every((u) => u.dug),
      });
      if (html !== stack.html) {
        stack.obj.element.innerHTML = html;
        stack.html = html;
      }
      const el = stack.obj.element;
      el.title = this.opts.tooltip(units);
      el.classList.toggle('selected', selected > 0);
      el.classList.toggle('enemy', first.side !== this.playerSide);
      // Both sides in one province (grey zone): nudge them apart.
      const other = groups.has(key.replace(`:${first.side}:`, `:${first.side === 'UA' ? 'RU' : 'UA'}:`));
      el.style.marginLeft = other ? (first.side === 'UA' ? '-20px' : '20px') : '0';
    }
    for (const [key, stack] of this.stacks)
      if (!seen.has(key)) {
        this.group.remove(stack.obj);
        stack.obj.element.remove();
        this.stacks.delete(key);
      }
    this.rebuildRoutes();
  }

  private createStack(key: string): Stack {
    const el = document.createElement('div');
    el.className = 'unit-plate';
    const obj = new CSS2DObject(el);
    obj.center.set(0.5, 0.6);
    this.group.add(obj);
    const stack: Stack = { key, units: [], x: 0, y: 0, obj, html: '' };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) {
        this.opts.forwardPointer(e);
        return;
      }
      e.stopPropagation();
    });
    el.addEventListener('pointerup', (e) => {
      if (e.button !== 0) this.opts.forwardPointer(e);
    });
    el.addEventListener('pointermove', (e) => this.opts.forwardPointer(e));
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.opts.onPlateClick(
        stack.units.map((u) => u.id),
        e.shiftKey,
      );
    });
    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (stack.units[0]) this.opts.onPlateDoubleClick(stack.units[0].id);
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => this.opts.forwardWheel(e), { passive: false });
    return stack;
  }

  private rebuildRoutes(): void {
    const normal: number[] = [];
    const selected: number[] = [];
    const preview: number[] = [];
    for (const o of this.arrowObjs) {
      this.group.remove(o);
      o.element.remove();
    }
    this.arrowObjs = [];
    const drawn = new Set<string>();
    const pushPath = (out: number[], pts: [number, number][]) => {
      for (let i = 0; i + 1 < pts.length; i++) out.push(pts[i]![0], pts[i]![1], 1, pts[i + 1]![0], pts[i + 1]![1], 1);
    };
    for (const u of this.units) {
      if (u.side !== this.playerSide || (!u.legTo && !u.path.length)) continue;
      const pts: [number, number][] = [this.positions.get(u.id)!];
      if (u.legTo) pts.push(u.returning ? this.centerOf(u.province)! : this.centerOf(u.legTo)!);
      for (const p of u.path) pts.push(this.centerOf(p)!);
      const isSel = this.selection.has(u.id);
      // Units on the same route share one arrow.
      const key = `${isSel}:${pts.map((p) => `${Math.round(p[0])},${Math.round(p[1])}`).join(';')}`;
      if (drawn.has(key)) continue;
      drawn.add(key);
      pushPath(isSel ? selected : normal, pts);
      if (pts.length >= 2) this.addArrow(pts, isSel ? COLORS.ink : COLORS.inkMuted, isSel ? this.opts.etaLabel(u.etaHours) : null);
    }
    if (this.preview) {
      const byPath = new Map<string, RouteView>();
      for (const r of this.preview.routes) byPath.set(r.path.join('>'), r);
      for (const r of byPath.values()) {
        const pts = r.path.map((p) => this.centerOf(p)!);
        const start = this.positions.get(r.unitId);
        if (start) pts.unshift(start);
        pushPath(preview, pts);
      }
      const slowest = this.preview.routes.reduce((m, r) => Math.max(m, r.etaHours), 0);
      const longest = this.preview.routes.reduce<RouteView | null>((m, r) => (!m || r.path.length > m.path.length ? r : m), null);
      if (longest && longest.path.length >= 2)
        this.addArrow(
          longest.path.map((p) => this.centerOf(p)!),
          COLORS.brass,
          this.opts.etaLabel(slowest),
        );
    }
    this.setLine(this.routeLines, normal);
    this.setLine(this.selectedRouteLines, selected);
    this.setLine(this.previewLines, preview);
  }

  private setLine(line: LineSegments2, segs: number[]): void {
    line.geometry.dispose();
    const g = new LineSegmentsGeometry();
    if (segs.length) g.setPositions(segs);
    line.geometry = g;
    if (segs.length) line.computeLineDistances();
    line.visible = segs.length > 0;
  }

  /** Arrowhead at the end of a route, turned along the last leg, with an optional time label. */
  private addArrow(pts: [number, number][], color: string, label: string | null): void {
    const end = pts[pts.length - 1]!;
    const prev = pts[pts.length - 2]!;
    // World y points up, screen y down.
    const angle = (Math.atan2(-(end[1] - prev[1]), end[0] - prev[0]) * 180) / Math.PI;
    const el = document.createElement('div');
    el.className = 'route-end';
    el.innerHTML =
      `<svg width="16" height="16" viewBox="-8 -8 16 16" style="transform: rotate(${angle.toFixed(1)}deg)">` +
      `<path d="M-6 -5 L5 0 L-6 5" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>` +
      (label ? `<span class="eta">${label}</span>` : '');
    const obj = new CSS2DObject(el);
    obj.position.set(end[0], end[1], 3);
    obj.center.set(0.5, 0.5);
    this.group.add(obj);
    this.arrowObjs.push(obj);
  }

  dispose(): void {
    for (const s of this.stacks.values()) s.obj.element.remove();
    for (const o of this.arrowObjs) o.element.remove();
    for (const m of this.materials) m.dispose();
  }
}
