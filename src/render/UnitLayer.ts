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
import { PLATE_LEFT, PLATE_SVG_W, plateSvg } from './unitSymbols';
import { DrawIn, truncatePolyline } from './drawIn';
import { opGroupAmount, plateOpacity } from './zoom';

/** How long a plate glides to its new place after a snapshot (MAP-01). */
const GLIDE_MS = 700;

export interface UnitLayerOptions {
  /** Left click on a plate: the units in the stack, and whether Shift was held. */
  onPlateClick: (unitIds: string[], additive: boolean) => void;
  onPlateDoubleClick: (unitId: string) => void;
  /** Tooltip text for a stack (used where no hover card is shown). */
  tooltip: (units: UnitView[]) => string;
  /** The pointer entered a plate (units in the stack and the plate's screen box), or left it. */
  onPlateHover?: (units: UnitView[] | null, box: DOMRect | null) => void;
  /** Label for an operational group on level 1 (sector id). */
  groupLabel?: (side: 'UA' | 'RU', sector: string) => string;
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
  /** Where the plate is drawn now, gliding from (fx, fy) to (x, y). */
  cx: number;
  cy: number;
  fx: number;
  fy: number;
  glideStart: number;
  obj: CSS2DObject;
  html: string;
}

/** An operational group on level 1: every formation of one side in one sector. */
interface Group {
  obj: CSS2DObject;
  units: string[];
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
  /** Where each unit's plate was last drawn, so a new stack glides from there. */
  private drawnAt = new Map<string, [number, number]>();
  private groups = new Map<string, Group>();
  private level = 2;
  private readonly routeDraw = new DrawIn(400);
  private hovered: Stack | null = null;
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

  /** Zoom level: plates fade in from the operational groups and out towards level 4 (MAP-14). */
  setLevel(level: number): void {
    const before = this.level;
    this.level = level;
    const op = plateOpacity(level).toFixed(2);
    if (op !== plateOpacity(before).toFixed(2) || opGroupAmount(level).toFixed(2) !== opGroupAmount(before).toFixed(2)) this.applyLevel();
  }

  private applyLevel(): void {
    const op = plateOpacity(this.level);
    for (const st of this.stacks.values()) {
      st.obj.visible = op > 0.02;
      st.obj.element.style.opacity = op.toFixed(2);
    }
    const g = opGroupAmount(this.level);
    for (const gr of this.groups.values()) {
      gr.obj.visible = g > 0.02;
      gr.obj.element.style.opacity = g.toFixed(2);
    }
  }

  /** Per-frame animation; true while plates glide or routes are drawn in. */
  animate(now: number): boolean {
    let moving = false;
    for (const st of this.stacks.values()) {
      const t = Math.min(1, (now - st.glideStart) / GLIDE_MS);
      const e = t * (2 - t);
      const x = st.fx + (st.x - st.fx) * e;
      const y = st.fy + (st.y - st.fy) * e;
      if (x !== st.cx || y !== st.cy) {
        st.cx = x;
        st.cy = y;
        st.obj.position.set(x, y, 2);
        for (const u of st.units) this.drawnAt.set(u.id, [x, y]);
        moving = true;
      }
    }
    if (this.routeDraw.busy(now)) {
      this.rebuildRoutes(now);
      moving = true;
    }
    return moving;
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
    const now = performance.now();
    for (const u of this.units) {
      const pos = this.unitPosition(u);
      this.positions.set(u.id, pos);
      // Units standing in a province stack per side; moving units stack per leg and quarter of
      // the leg, and glide from where they were drawn (MAP-01).
      const key = u.legTo
        ? `m:${u.side}:${u.province}>${u.legTo}:${Math.round(u.legProgress / 250)}`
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
        const from = units.map((u) => this.drawnAt.get(u.id)).find((p) => p) ?? pos;
        stack.cx = stack.fx = from[0];
        stack.cy = stack.fy = from[1];
        stack.x = pos[0];
        stack.y = pos[1];
        stack.glideStart = now;
        stack.obj.position.set(from[0], from[1], 2);
        stack.obj.visible = plateOpacity(this.level) > 0.02;
        stack.obj.element.style.opacity = plateOpacity(this.level).toFixed(2);
        this.stacks.set(key, stack);
      } else if (stack.x !== pos[0] || stack.y !== pos[1]) {
        stack.fx = stack.cx;
        stack.fy = stack.cy;
        stack.x = pos[0];
        stack.y = pos[1];
        stack.glideStart = now;
      }
      stack.units = units;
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
        status: {
          reserve: units.every((u) => u.posture === 'reserve' || u.stance === 'reserve'),
          exhausted: units.some((u) => u.intel === 'identified' && u.fatigue >= 70),
        },
      });
      if (html !== stack.html) {
        stack.obj.element.innerHTML = html;
        stack.html = html;
      }
      const el = stack.obj.element;
      if (!this.opts.onPlateHover) el.title = this.opts.tooltip(units);
      if (this.hovered === stack) this.opts.onPlateHover?.(units, el.getBoundingClientRect());
      el.classList.toggle('selected', selected > 0);
      el.classList.toggle('enemy', first.side !== this.playerSide);
      // Both sides in one province (grey zone): nudge them apart.
      const other = groups.has(key.replace(`:${first.side}:`, `:${first.side === 'UA' ? 'RU' : 'UA'}:`));
      el.style.marginLeft = other ? (first.side === 'UA' ? '-20px' : '20px') : '0';
    }
    for (const [key, stack] of this.stacks)
      if (!seen.has(key)) {
        if (this.hovered === stack) {
          this.hovered = null;
          this.opts.onPlateHover?.(null, null);
        }
        this.group.remove(stack.obj);
        stack.obj.element.remove();
        this.stacks.delete(key);
      }
    for (const id of [...this.drawnAt.keys()]) if (!this.positions.has(id)) this.drawnAt.delete(id);
    this.rebuildGroups();
    this.rebuildRoutes();
  }

  /**
   * Level 1 (section 14): one marker per operational group, here every formation of a side in
   * one front sector, at their mean position with the number of formations.
   */
  private rebuildGroups(): void {
    const by = new Map<string, UnitView[]>();
    for (const u of this.units) {
      // Own and identified formations group by sector; formations only detected (no sector
      // known) group by area, about 250 km squares.
      const p = this.positions.get(u.id)!;
      const cell = 250 * this.map.coordUnitsPerKm;
      const key = u.sector ? `${u.side}:${u.sector}` : `${u.side}:@${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`;
      let l = by.get(key);
      if (!l) by.set(key, (l = []));
      l.push(u);
    }
    const g = opGroupAmount(this.level);
    for (const [key, list] of by) {
      let gr = this.groups.get(key);
      if (!gr) {
        const el = document.createElement('div');
        el.className = 'op-group';
        const obj = new CSS2DObject(el);
        obj.center.set(0.5, 0.5);
        this.group.add(obj);
        gr = { obj, units: [], html: '' };
        const ref = gr;
        el.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) this.opts.forwardPointer(e);
          else e.stopPropagation();
        });
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.opts.onPlateClick(ref.units, e.shiftKey);
        });
        el.addEventListener('wheel', (e) => this.opts.forwardWheel(e), { passive: false });
        this.groups.set(key, gr);
      }
      gr.units = list.map((u) => u.id);
      let x = 0;
      let y = 0;
      for (const u of list) {
        const p = this.positions.get(u.id)!;
        x += p[0];
        y += p[1];
      }
      gr.obj.position.set(x / list.length, y / list.length, 2);
      const side = list[0]!.side;
      const own = side === this.playerSide;
      const sector = list[0]!.sector;
      const label = own && sector ? (this.opts.groupLabel?.(side, sector) ?? '') : '';
      const html =
        plateSvg({ side, own, symbol: own ? 'infantry' : 'unknown', echelon: 'corps', count: list.length, strength: 100, org: 100, selected: 0, moving: false }) +
        (label ? `<span class="op-label">${escapeHtml(label)}</span>` : '');
      if (html !== gr.html) {
        gr.obj.element.innerHTML = html;
        gr.html = html;
      }
      gr.obj.element.classList.toggle('enemy', !own);
      gr.obj.element.classList.toggle('selected', list.some((u) => this.selection.has(u.id)));
      gr.obj.visible = g > 0.02;
      gr.obj.element.style.opacity = g.toFixed(2);
    }
    for (const [key, gr] of this.groups)
      if (!by.has(key)) {
        this.group.remove(gr.obj);
        gr.obj.element.remove();
        this.groups.delete(key);
      }
  }

  private createStack(key: string): Stack {
    const el = document.createElement('div');
    el.className = 'unit-plate';
    const obj = new CSS2DObject(el);
    // The 30 px plate (not the SVG with its icon margin) is centred on the position.
    obj.center.set((PLATE_LEFT + 15) / PLATE_SVG_W, 0.6);
    this.group.add(obj);
    const stack: Stack = { key, units: [], x: 0, y: 0, cx: 0, cy: 0, fx: 0, fy: 0, glideStart: 0, obj, html: '' };
    el.addEventListener('pointerenter', () => {
      this.hovered = stack;
      this.opts.onPlateHover?.(stack.units, el.getBoundingClientRect());
    });
    el.addEventListener('pointerleave', () => {
      if (this.hovered === stack) this.hovered = null;
      this.opts.onPlateHover?.(null, null);
    });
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

  private rebuildRoutes(now = performance.now()): void {
    const normal: number[] = [];
    const selected: number[] = [];
    const preview: number[] = [];
    for (const o of this.arrowObjs) {
      this.group.remove(o);
      o.element.remove();
    }
    this.arrowObjs = [];
    const drawn = new Set<string>();
    const routeKeys = new Set<string>();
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
      // A new order is drawn in like a pencil stroke (MAP-12); the route key ignores the start,
      // which moves with the unit.
      const orderKey = `${u.id}>${u.target ?? ''}>${u.path.join(',')}`;
      routeKeys.add(orderKey);
      const frac = this.routeDraw.progress(orderKey, now);
      if (frac < 1) {
        const part = truncatePolyline(pts, frac);
        pushPath(isSel ? selected : normal, part);
        continue;
      }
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
    this.routeDraw.keep(routeKeys);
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
    for (const g of this.groups.values()) g.obj.element.remove();
    for (const o of this.arrowObjs) o.element.remove();
    for (const m of this.materials) m.dispose();
  }
}

function escapeHtml(t: string): string {
  return t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
