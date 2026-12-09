// Battles, bridges and battle plans on the map (phase 3). Battles get a crossed-swords marker
// with the attacker's control, bridges a small mark coloured by condition, and plans a front
// line and an offensive arrow. Reads the world snapshot from the worker; never changes state.

import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { MapData } from '../sim/mapTypes';
import type { BattleView, BridgeView, UnitView, WorldSnapshot } from '../worker/protocol';
import { COLORS } from './palette';
import { battleMeter, meterColor, meterRingDash, meterTurned, sectorMeter, type MeterBand, type MeterReading } from './battleMeter';
import { DrawIn, truncatePolyline } from './drawIn';
import { meterMode } from './zoom';

export interface OverlayOptions {
  onBattleClick: (provinceId: string) => void;
  /** Tooltip for a battle meter (the UI owns translations). */
  meterTitle?: (b: BattleView, r: MeterReading) => string;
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

/** A battle meter on the map, with what is needed to animate it (MAP-03, MAP-06, MAP-10). */
interface Meter {
  obj: CSS2DObject;
  reading: MeterReading;
  /** The number shown, counting towards reading.value. */
  shown: number;
  from: number;
  tweenStart: number;
  band: MeterBand | undefined;
  turnedAt: number;
  linesTaken: number;
  stampAt: number;
}

const RING_R = 13;
const RING_C = 2 * Math.PI * RING_R;
const TWEEN_MS = 300;
const TURN_MS = 1400;
const STAMP_MS = 600;

export class OverlayLayer {
  private readonly group = new THREE.Group();
  private readonly centers = new Map<string, Pt>();
  private readonly opts: OverlayOptions;
  private readonly battles = new Map<string, Meter>();
  private readonly sectors = new Map<string, Meter>();
  private units = new Map<string, UnitView>();
  private level = 1;
  private colorBlind = false;
  private readonly arrowDraw = new DrawIn(600);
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

  setUnits(units: UnitView[]): void {
    this.units = new Map(units.map((u) => [u.id, u]));
    if (this.world) this.updateBattles(this.world);
  }

  setLevel(level: number): void {
    const before = meterMode(this.level);
    this.level = level;
    if (meterMode(level) !== before) this.applyMode();
  }

  setColorBlind(on: boolean): void {
    this.colorBlind = on;
    for (const m of [...this.battles.values(), ...this.sectors.values()]) this.paint(m, performance.now());
  }

  /** Per-frame animation; true while something moved and the labels need drawing. */
  animate(now: number): boolean {
    let moved = false;
    for (const m of [...this.battles.values(), ...this.sectors.values()]) {
      const active = m.shown !== m.reading.value || now - m.turnedAt < TURN_MS || now - m.stampAt < STAMP_MS;
      if (active) {
        this.paint(m, now);
        moved = true;
      }
    }
    if (this.arrowDraw.busy(now)) {
      this.updatePlans(now);
      moved = true;
    }
    return moved;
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
    const now = performance.now();
    const seen = new Set<string>();
    const bySector = new Map<string, { list: { reading: MeterReading; weight: number }[]; pos: Pt[] }>();
    const known = (id: string) => this.units.get(id)?.intel === 'identified';
    for (const b of world.battles) {
      seen.add(b.province);
      const reading = battleMeter(b, this.playerSide, known);
      let m = this.battles.get(b.province);
      if (!m) {
        m = this.createMeter('battle', this.centers.get(b.province), reading, b.linesTaken, () => this.opts.onBattleClick(b.province));
        this.battles.set(b.province, m);
      }
      this.setReading(m, reading, now);
      if (b.linesTaken > m.linesTaken) m.stampAt = now;
      m.linesTaken = b.linesTaken;
      m.obj.element.dataset['attacker'] = b.attacker;
      m.obj.element.title = this.opts.meterTitle?.(b, reading) ?? '';
      this.paint(m, now);
      // Front section on level 1: the sector of the player's formations in the battle.
      const own = (b.attacker === this.playerSide ? b.attackers : b.defenders).map((id) => this.units.get(id)).find((u) => u);
      const c = this.centers.get(b.province);
      if (own && c) {
        let e = bySector.get(own.sector);
        if (!e) bySector.set(own.sector, (e = { list: [], pos: [] }));
        e.pos.push(c);
        e.list.push({ reading, weight: b.widthAttacker + b.widthDefender });
      }
    }
    for (const [pid, m] of this.battles)
      if (!seen.has(pid)) {
        this.group.remove(m.obj);
        m.obj.element.remove();
        this.battles.delete(pid);
      }
    const seenSectors = new Set<string>();
    for (const [sector, e] of bySector) {
      const reading = sectorMeter(e.list);
      if (!reading) continue;
      seenSectors.add(sector);
      const x = e.pos.reduce((a, p) => a + p[0], 0) / e.pos.length;
      const y = e.pos.reduce((a, p) => a + p[1], 0) / e.pos.length;
      let m = this.sectors.get(sector);
      if (!m) {
        m = this.createMeter('sector', [x, y], reading, 0, null);
        this.sectors.set(sector, m);
      }
      m.obj.position.set(x, y, 4);
      this.setReading(m, reading, now);
      this.paint(m, now);
    }
    for (const [k, m] of this.sectors)
      if (!seenSectors.has(k)) {
        this.group.remove(m.obj);
        m.obj.element.remove();
        this.sectors.delete(k);
      }
    this.applyMode();
  }

  private createMeter(kind: 'battle' | 'sector', at: Pt | undefined, reading: MeterReading, linesTaken: number, onClick: (() => void) | null): Meter {
    const el = document.createElement('div');
    el.className = `battle-meter ${kind}`;
    el.innerHTML =
      `<svg width="34" height="34" viewBox="-17 -17 34 34" aria-hidden="true">` +
      `<circle class="halo" r="16"/>` +
      `<circle class="plate" r="${RING_R + 1.5}"/>` +
      `<circle class="track" r="${RING_R}"/>` +
      `<circle class="ring" r="${RING_R}" transform="rotate(-90)" stroke-dasharray="0 ${RING_C.toFixed(2)}"/>` +
      `</svg><span class="num"></span><span class="trend"></span>` +
      (kind === 'battle' ? `<span class="swords">${SWORDS}</span><span class="stamp"></span>` : '');
    if (onClick) {
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
      });
    }
    const obj = new CSS2DObject(el);
    obj.center.set(-0.35, 1.25); // up and to the right of the unit plates
    if (kind === 'sector') obj.center.set(-0.7, 1.7);
    if (at) obj.position.set(at[0], at[1], 4);
    this.group.add(obj);
    return { obj, reading, shown: reading.value, from: reading.value, tweenStart: 0, band: undefined, turnedAt: -1e9, linesTaken, stampAt: -1e9 };
  }

  private setReading(m: Meter, reading: MeterReading, now: number): void {
    if (reading.value !== m.reading.value) {
      m.from = m.shown;
      m.tweenStart = now;
    }
    if (meterTurned(m.band, reading.band)) m.turnedAt = now;
    m.band = reading.band;
    m.reading = reading;
  }

  /** Draw a meter: the number counts towards the value and the colour glides (MAP-03). */
  private paint(m: Meter, now: number): void {
    const t = Math.min(1, (now - m.tweenStart) / TWEEN_MS);
    m.shown = t >= 1 ? m.reading.value : Math.round(m.from + (m.reading.value - m.from) * t);
    const r = m.reading;
    const el = m.obj.element;
    const color = meterColor(r.band, this.colorBlind);
    el.style.setProperty('--meter', color);
    const ring = el.querySelector('.ring') as SVGCircleElement;
    const dash = meterRingDash(r.band, this.colorBlind);
    // A dashed ring is drawn as a pattern along the filled part.
    const filled = (RING_C * m.shown) / 100;
    ring.setAttribute('stroke-dasharray', dash ? dashPattern(filled, RING_C) : `${filled.toFixed(2)} ${RING_C.toFixed(2)}`);
    (el.querySelector('.num') as HTMLElement).textContent = r.uncertain ? `~${m.shown}` : String(m.shown);
    (el.querySelector('.trend') as HTMLElement).textContent = r.trend === 'up' ? '▲' : r.trend === 'down' ? '▼' : '';
    el.classList.toggle('uncertain', r.uncertain);
    el.classList.toggle('turned', now - m.turnedAt < TURN_MS);
    el.classList.toggle('stamped', now - m.stampAt < STAMP_MS);
    el.classList.toggle(`band-win`, r.band === 'win');
    el.classList.toggle(`band-lose`, r.band === 'lose');
  }

  /** Battle meters on levels 2–3, section meters on level 1, small markers on 4–5. */
  private applyMode(): void {
    const mode = meterMode(this.level);
    for (const m of this.battles.values()) {
      m.obj.visible = mode !== 'sector';
      m.obj.element.classList.toggle('compact', mode === 'none');
    }
    for (const m of this.sectors.values()) m.obj.visible = mode === 'sector';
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

  private updatePlans(now = performance.now()): void {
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
    const keys = new Set<string>();
    for (const p of this.world?.plans ?? []) {
      push(front, this.path(p.front));
      const full = this.arrowPath(p.front, p.arrow);
      // A new offensive arrow grows along its route (MAP-02).
      const key = `${p.id}:${p.arrow.join('>')}`;
      keys.add(key);
      const a = truncatePolyline(full, this.arrowDraw.progress(key, now));
      push(arrow, a);
      if (a.length >= 2) this.addHead(a, color, p.executing);
    }
    this.arrowDraw.keep(keys);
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
    for (const o of [...this.bridges.values(), ...this.heads]) o.element.remove();
    for (const m of [...this.battles.values(), ...this.sectors.values()]) m.obj.element.remove();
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

/** Dash pattern for colour-blind mode: dashes along the filled part, then a gap for the rest. */
function dashPattern(filled: number, total: number): string {
  const out: number[] = [];
  let used = 0;
  while (used + 7 <= filled) {
    out.push(4, 3);
    used += 7;
  }
  if (filled - used > 0) out.push(filled - used, 0);
  out.push(0, total);
  return out.map((v) => v.toFixed(2)).join(' ');
}
