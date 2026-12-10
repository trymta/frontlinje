// The battle choreography for levels 4 and 5 (docs/kamp.md, sections 14, 23 and 28). Pure, no
// Three.js or DOM, so it can be tested against a frozen game state.
//
// The simulation only counts battalions. This module makes the soldiers and vehicles of the
// battalions in view from their men and equipment, puts them in positions around their anchor
// points, and lets them act out the combat events:
//
// - Every battalion gets soldiers in proportion to its men and vehicles from its equipment
//   (kit.ts). A battalion at 60 % strength shows 60 % of the figures of a full one.
// - When the simulation says a battalion lost men, exactly that many soldiers are hit, timed
//   with the combat events that caused it (impacts, drone hits, losses). A quarter fall, two
//   thirds are wounded and the rest go missing (section 28.2). Vehicles are wrecked the same way.
// - Wounded soldiers lie and call for a medic; a comrade drags them into cover, gives first aid
//   and takes them back. The fallen stay where they fell: at most 200 in a scene, never removed
//   while the camera sees them, and removed after the camera has been away for 10 game minutes.
// - Everything the simulation does not say (where a soldier walks, when he fires, where a miss
//   goes) comes from this module's own seed. Nothing here is ever sent back to the simulation.

import display from '../../data/display.json';
import type { CombatEvent } from '../../sim/types';
import type { BattleView, UnitView } from '../../worker/protocol';
import { battalionMen, battalionVehicles, isCombatVehicle, type VehicleClass } from './kit';

const CAS = display.casualties;

export type SoldierState = 'ready' | 'prone' | 'move' | 'wounded' | 'helping' | 'evac' | 'fallen' | 'missing' | 'gone';
export type Pose = 'stand' | 'kneel' | 'prone' | 'down';

export interface Soldier {
  id: number;
  unit: string;
  bn: number;
  side: 0 | 1;
  /** Position in metres (map projection), and where the soldier is going. */
  x: number;
  y: number;
  tx: number;
  ty: number;
  heading: number;
  state: SoldierState;
  pose: Pose;
  /** Real time (ms) the current state ends, or until the soldier keeps firing. */
  until: number;
  fireUntil: number;
  /** Offset in the battalion's frame: along the front and towards the enemy (metres). */
  ox: number;
  oy: number;
  /** For a wounded soldier, the comrade helping; for a helper, the wounded. */
  buddy: number;
  /** Blood shown on the ground and uniform (only with the blood setting on). */
  blood: boolean;
  /** Game minute the camera last saw a fallen soldier. */
  seen: number;
  /** Game minute the soldier fell (oldest fallen are removed first). */
  fellAt: number;
  seed: number;
}

export type VehicleState = 'ready' | 'move' | 'wreck';

export interface Vehicle {
  id: number;
  unit: string;
  bn: number;
  side: 0 | 1;
  cls: VehicleClass;
  x: number;
  y: number;
  tx: number;
  ty: number;
  heading: number;
  /** Turret direction relative to north (radians). */
  turret: number;
  state: VehicleState;
  fireUntil: number;
  /** Real time until a wreck stops burning. */
  burnUntil: number;
  ox: number;
  oy: number;
  seed: number;
}

export type EffectKind = 'tracer' | 'flash' | 'impact' | 'smoke' | 'drone' | 'blood' | 'fire' | 'rocket';

export interface Effect {
  kind: EffectKind;
  x: number;
  y: number;
  /** End point for tracers, rockets and drones. */
  x2: number;
  y2: number;
  t0: number;
  dur: number;
  side: 0 | 1 | 2;
  size: number;
  seed: number;
}

export interface ChoreoSettings {
  /** Blood on or off (section 28.6). */
  blood: boolean;
  /** 'full' shows wounded and fallen; 'simplified' helps the wounded back and shows no fallen. */
  casualties: 'full' | 'simplified';
}

export interface ChoreoEnv {
  /** Position of an anchor (or the province centre for null) in metres. */
  anchor: (province: string, anchor: string | null) => readonly [number, number] | undefined;
  center: (province: string) => readonly [number, number] | undefined;
}

export interface ChoreoView {
  /** Centre and radius of the area to fill with figures, metres. */
  x: number;
  y: number;
  r: number;
}

export interface Caps {
  soldiers: number;
  vehicles: number;
  effects: number;
}

interface Battalion {
  key: string;
  unit: string;
  bn: number;
  side: 0 | 1;
  /** Frame: origin and facing (unit vector towards the enemy). */
  x: number;
  y: number;
  fx: number;
  fy: number;
  /** Soldiers shown per man (the same for every battalion built in one sync). */
  scale: number;
  soldiers: Soldier[];
  vehicles: Vehicle[];
  /** Hits the simulation has given that have not been shown yet. */
  pendingHits: number;
  pendingWrecks: number;
  hits: number;
  marching: boolean;
  fighting: boolean;
  attacking: boolean;
  /** Seen in this sync. */
  mark: number;
}

const SQUAD = 8;
const SOLDIER_SPEED = 1.4; // m/s, walking with kit
const VEHICLE_SPEED = 6;
const FRONTAGE_M = 600;

/** Small seeded generator (mulberry32). Graphics only, never the game's seed. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string, salt = 0): number {
  let h = 0x811c9dc5 ^ salt;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

const SIDE = (s: 'UA' | 'RU'): 0 | 1 => (s === 'UA' ? 0 : 1);

export class Choreography {
  readonly soldiers: Soldier[] = [];
  readonly vehicles: Vehicle[] = [];
  readonly effects: Effect[] = [];
  /** Fallen soldiers whose battalion has left the scene stay here (section 28.2). */
  private readonly lingering: Soldier[] = [];
  private readonly wrecks: Vehicle[] = [];
  private readonly bns = new Map<string, Battalion>();
  private readonly env: ChoreoEnv;
  private readonly seed: number;
  settings: ChoreoSettings;
  private units = new Map<string, UnitView>();
  private battles: BattleView[] = [];
  private nextId = 1;
  private mark = 0;
  private rand: () => number;
  private lastNow = 0;
  private ambientAt = 0;

  constructor(env: ChoreoEnv, seed = 0x5eed, settings: ChoreoSettings = { blood: true, casualties: 'full' }) {
    this.env = env;
    this.seed = seed;
    this.settings = settings;
    this.rand = rng(seed);
  }

  /** Number of battalions in the scene. */
  get battalionCount(): number {
    return this.bns.size;
  }

  /** Fallen soldiers in the scene (in battalions and left behind). */
  fallen(): Soldier[] {
    return [...this.soldiers.filter((s) => s.state === 'fallen'), ...this.lingering];
  }

  allWrecks(): Vehicle[] {
    return [...this.vehicles.filter((v) => v.state === 'wreck'), ...this.wrecks];
  }

  /**
   * Bring the scene up to date with a snapshot: build the battalions in view, drop the ones that
   * left, and turn changes in men and equipment into pending hits and wrecks.
   */
  sync(units: readonly UnitView[], battles: readonly BattleView[], view: ChoreoView, now: number, caps: Caps, tickMs = 1000): void {
    this.units = new Map(units.map((u) => [u.id, u]));
    this.battles = [...battles];
    this.mark++;
    const fighting = new Map<string, { b: BattleView; attacker: boolean }>();
    for (const b of battles) {
      for (const id of b.attackers) fighting.set(id, { b, attacker: true });
      for (const id of b.defenders) fighting.set(id, { b, attacker: false });
    }
    // Battalions in view, with their frame.
    const wanted: { u: UnitView; bn: number; x: number; y: number; fx: number; fy: number; marching: boolean; f?: { b: BattleView; attacker: boolean } }[] = [];
    const r2 = (view.r * 1.25) ** 2;
    for (const u of units) {
      const f = fighting.get(u.id);
      for (let bn = 0; bn < Math.max(1, u.battalions); bn++) {
        const fr = this.frame(u, bn, f);
        if (!fr) continue;
        if ((fr.x - view.x) ** 2 + (fr.y - view.y) ** 2 > r2) continue;
        wanted.push({ u, bn, ...fr, f });
      }
    }
    // One scale for the battalions built now, so the soldier cap holds.
    let men = 0;
    for (const w of wanted) if (!this.bns.has(`${w.u.id}#${w.bn}`)) men += battalionMen(w.u);
    for (const b of this.bns.values()) men += b.soldiers.filter(alive).length / Math.max(1e-6, b.scale);
    const scale = men > 0 ? Math.min(1, caps.soldiers / men) : 1;
    let vehiclesLeft = caps.vehicles;
    for (const b of this.bns.values()) vehiclesLeft -= b.vehicles.length;

    for (const w of wanted) {
      const key = `${w.u.id}#${w.bn}`;
      let b = this.bns.get(key);
      if (!b) {
        b = this.build(w.u, w.bn, w, scale, Math.max(0, vehiclesLeft));
        vehiclesLeft -= b.vehicles.length;
        this.bns.set(key, b);
      }
      b.mark = this.mark;
      b.marching = w.marching;
      b.fighting = !!w.f && (w.f.b.phase === 'approach' || w.f.b.phase === 'assault' || w.f.b.phase === 'decision');
      b.attacking = !!w.f?.attacker;
      const moved = Math.hypot(w.x - b.x, w.y - b.y) > 1 || Math.abs(w.fx - b.fx) + Math.abs(w.fy - b.fy) > 1e-3;
      b.x = w.x;
      b.y = w.y;
      b.fx = w.fx;
      b.fy = w.fy;
      if (moved) this.retarget(b);
      this.reconcile(b, w.u, now, tickMs);
    }
    // Battalions that left: their soldiers go, the fallen and the wrecks stay for a while.
    for (const [key, b] of this.bns) {
      if (b.mark === this.mark) continue;
      for (const s of b.soldiers) if (s.state === 'fallen') this.lingering.push(s);
      for (const v of b.vehicles) if (v.state === 'wreck') this.wrecks.push(v);
      this.bns.delete(key);
    }
    this.rebuildLists();
    this.trimFallen(-1, () => true);
  }

  /** Where battalion bn of a unit stands and which way it faces, in metres. */
  private frame(u: UnitView, bn: number, f?: { b: BattleView; attacker: boolean }): { x: number; y: number; fx: number; fy: number; marching: boolean } | undefined {
    const home = this.env.anchor(u.province, u.slots[bn] ?? null);
    if (!home) return undefined;
    let x = home[0];
    let y = home[1];
    let marching = false;
    let face: readonly [number, number] | undefined;
    if (u.legTo) {
      // On the march: along the leg, as far as the simulation has come, in a column.
      const to = this.env.center(u.legTo);
      const from = this.env.center(u.province);
      if (to && from) {
        const t = u.legProgress / 1000;
        x = from[0] + (to[0] - from[0]) * t - (to[0] - from[0]) * 0.004 * bn;
        y = from[1] + (to[1] - from[1]) * t - (to[1] - from[1]) * 0.004 * bn;
        face = to;
        marching = true;
      }
    }
    if (!face && f) {
      if (f.attacker) {
        face = this.env.center(f.b.province);
        // Attackers move up towards the enemy as the battle goes on (control %).
        const target = this.env.anchor(f.b.province, mirrorAnchor(u.slots[bn] ?? null, u.province));
        if (target && f.b.phase !== 'buildup' && f.b.phase !== 'preparation') {
          const t = Math.min(1, (f.b.phase === 'approach' ? 0.15 : 0.3) + (0.7 * f.b.controlPct) / 100);
          x += (target[0] - x) * t;
          y += (target[1] - y) * t;
        }
      } else {
        const att = f.b.attackers.map((id) => this.units.get(id)).find((a) => a);
        face = att ? this.env.center(att.province) : undefined;
        // Defenders give ground as the lines fall.
        if (face && f.b.lines > 0) {
          const back = (f.b.linesTaken / f.b.lines) * 400;
          const d = Math.hypot(face[0] - x, face[1] - y) || 1;
          x -= ((face[0] - x) / d) * back;
          y -= ((face[1] - y) / d) * back;
        }
      }
    }
    if (!face) {
      const slot = u.slots[bn] ?? '';
      const nb = slot.startsWith('f:') ? slot.split(':')[1] : u.attackTarget;
      face = nb ? this.env.center(nb) : undefined;
    }
    let fx = 0;
    let fy = 1;
    if (face) {
      const d = Math.hypot(face[0] - x, face[1] - y);
      if (d > 1) {
        fx = (face[0] - x) / d;
        fy = (face[1] - y) / d;
      }
    }
    return { x, y, fx, fy, marching };
  }

  private build(u: UnitView, bn: number, w: { x: number; y: number; fx: number; fy: number; marching: boolean }, scale: number, vehicleRoom: number): Battalion {
    const side = SIDE(u.side);
    const b: Battalion = {
      key: `${u.id}#${bn}`,
      unit: u.id,
      bn,
      side,
      x: w.x,
      y: w.y,
      fx: w.fx,
      fy: w.fy,
      scale,
      soldiers: [],
      vehicles: [],
      pendingHits: 0,
      pendingWrecks: 0,
      hits: 0,
      marching: w.marching,
      fighting: false,
      attacking: false,
      mark: this.mark,
    };
    const r = rng(hashStr(b.key, this.seed));
    const n = Math.round(battalionMen(u) * scale);
    const squads = Math.max(1, Math.ceil(n / SQUAD));
    const artillery = u.type === 'artillery';
    for (let i = 0; i < n; i++) {
      const sq = Math.floor(i / SQUAD);
      const k = i % SQUAD;
      const along = artillery ? (r() - 0.5) * 300 : ((sq + 0.5) / squads - 0.5) * FRONTAGE_M + (k - SQUAD / 2) * 3.5 + (r() - 0.5) * 2;
      const depth = artillery ? -60 - r() * 120 : (sq % 2 === 0 ? 0 : -45) + (r() - 0.5) * 6;
      b.soldiers.push(this.soldier(u, bn, side, along, depth, r));
    }
    // Vehicles: combat vehicles just behind their squads, the rest further back.
    let room = vehicleRoom;
    let combat = 0;
    let rear = 0;
    for (const { cls, n: count } of battalionVehicles(u)) {
      for (let i = 0; i < count && room > 0; i++, room--) {
        let along: number;
        let depth: number;
        if (cls === 'spg' || cls === 'mlrs') {
          along = (i - count / 2) * 55;
          depth = -40;
        } else if (isCombatVehicle(cls)) {
          along = ((combat + 0.5) / Math.max(1, squads) - 0.5) * FRONTAGE_M + (r() - 0.5) * 10;
          depth = -70 - (combat % 3) * 25 - r() * 15;
          combat++;
        } else {
          along = (rear % 6 - 2.5) * 30 + (r() - 0.5) * 8;
          depth = -350 - Math.floor(rear / 6) * 30;
          rear++;
        }
        b.vehicles.push(this.vehicle(u, bn, side, cls, along, depth, r));
      }
    }
    this.retarget(b, true);
    return b;
  }

  private soldier(u: UnitView, bn: number, side: 0 | 1, ox: number, oy: number, r: () => number): Soldier {
    return {
      id: this.nextId++,
      unit: u.id,
      bn,
      side,
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      heading: 0,
      state: 'ready',
      pose: 'kneel',
      until: 0,
      fireUntil: 0,
      ox,
      oy,
      buddy: -1,
      blood: false,
      seen: 0,
      fellAt: 0,
      seed: Math.floor(r() * 2 ** 31),
    };
  }

  private vehicle(u: UnitView, bn: number, side: 0 | 1, cls: VehicleClass, ox: number, oy: number, r: () => number): Vehicle {
    return { id: this.nextId++, unit: u.id, bn, side, cls, x: 0, y: 0, tx: 0, ty: 0, heading: 0, turret: 0, state: 'ready', fireUntil: 0, burnUntil: 0, ox, oy, seed: Math.floor(r() * 2 ** 31) };
  }

  /** World position of a frame offset. Along runs to the right of the facing. */
  private place(b: Battalion, along: number, depth: number): [number, number] {
    // Right of the facing (fx, fy) is (fy, -fx).
    return [b.x + b.fy * along + b.fx * depth, b.y - b.fx * along + b.fy * depth];
  }

  /** New targets for every figure after the battalion's frame moved. */
  private retarget(b: Battalion, snap = false): void {
    const heading = Math.atan2(b.fx, b.fy);
    let col = 0;
    for (const v of b.vehicles) {
      if (v.state === 'wreck') continue;
      const [x, y] = b.marching ? this.place(b, 0, -col++ * 50) : this.place(b, v.ox, v.oy);
      v.tx = x;
      v.ty = y;
      if (snap) {
        v.x = x;
        v.y = y;
        v.heading = heading;
        v.turret = heading;
      }
    }
    for (const s of b.soldiers) {
      if (!alive(s) || s.state === 'helping' || s.state === 'evac') continue;
      const [x, y] = this.place(b, s.ox, s.oy);
      s.tx = x;
      s.ty = y;
      if (snap) {
        s.x = x;
        s.y = y;
        s.heading = heading;
      }
    }
  }

  /** Turn changes in men and equipment into pending hits and wrecks (or new arrivals). */
  private reconcile(b: Battalion, u: UnitView, now: number, tickMs: number): void {
    const target = Math.round(battalionMen(u) * b.scale);
    const living = b.soldiers.filter((s) => alive(s)).length - b.pendingHits;
    // Hits that no event claims while this tick plays are shown spread over the second after.
    const later = () => now + tickMs + 200 + this.rand() * 1200;
    if (living > target) {
      for (let i = living; i > target; i--) this.leftovers.push({ key: b.key, at: later(), wreck: false });
      b.pendingHits += living - target;
    } else if (living < target) {
      // Replacements walk up from the rear.
      const r = rng(hashStr(b.key, this.nextId));
      for (let i = living; i < target; i++) {
        const s = this.soldier(u, b.bn, b.side, (r() - 0.5) * FRONTAGE_M, -30 * r(), r);
        const [x, y] = this.place(b, s.ox, -500);
        s.x = x;
        s.y = y;
        [s.tx, s.ty] = this.place(b, s.ox, s.oy);
        b.soldiers.push(s);
      }
    }
    let want = 0;
    for (const { n } of battalionVehicles(u)) want += n;
    const have = b.vehicles.filter((v) => v.state !== 'wreck').length - b.pendingWrecks;
    // Vehicles beyond the scene's cap were never built, so only losses below what is shown count.
    const shown = Math.min(want, b.vehicles.length);
    if (have > shown) {
      for (let i = shown; i < have; i++) this.leftovers.push({ key: b.key, at: later(), wreck: true });
      b.pendingWrecks += have - shown;
    }
  }

  private leftovers: { key: string; at: number; wreck: boolean }[] = [];

  private rebuildLists(): void {
    this.soldiers.length = 0;
    this.vehicles.length = 0;
    for (const b of this.bns.values()) {
      for (const s of b.soldiers) if (s.state !== 'gone') this.soldiers.push(s);
      for (const v of b.vehicles) this.vehicles.push(v);
    }
    for (const s of this.lingering) this.soldiers.push(s);
    for (const v of this.wrecks) this.vehicles.push(v);
  }

  private battalionAt(unit: string | null, province: string, anchor: string | null): Battalion | undefined {
    if (!unit) return undefined;
    const u = this.units.get(unit);
    if (!u) return undefined;
    let bn = anchor ? u.slots.indexOf(anchor) : -1;
    if (bn < 0) bn = 0;
    return this.bns.get(`${unit}#${bn}`) ?? [...this.bns.values()].find((b) => b.unit === unit && u.province === province) ?? [...this.bns.values()].find((b) => b.unit === unit);
  }

  /**
   * Play the combat events of one tick, spread over the time the tick takes to play (by their
   * minute in the hour). Hits and wrecks the simulation gave are shown with the event that
   * caused them.
   */
  play(events: readonly CombatEvent[], now: number, tickMs: number): void {
    for (const e of events) {
      const at = now + (e.subTick / 60) * tickMs;
      this.queue.push({ e, at });
    }
    this.queue.sort((a, b) => a.at - b.at);
  }

  private queue: { e: CombatEvent; at: number }[] = [];

  private fire(e: CombatEvent, now: number, caps: Caps): void {
    const r = rng(e.id ^ this.seed);
    const tb = this.battalionAt(e.target, e.province, e.anchor);
    const sb = this.battalionAt(e.source, e.province, e.anchor);
    const at = this.env.anchor(e.province, e.anchor);
    const victimPoint = (): [number, number] | undefined => {
      if (tb) {
        const live = tb.soldiers.filter(alive);
        const pick = live[Math.floor(r() * live.length)];
        if (pick) return [pick.x + (r() - 0.5) * 30, pick.y + (r() - 0.5) * 30];
        return [tb.x + (r() - 0.5) * 200, tb.y + (r() - 0.5) * 200];
      }
      return at ? [at[0] + (r() - 0.5) * 300, at[1] + (r() - 0.5) * 300] : undefined;
    };
    switch (e.type) {
      case 'direct_fire': {
        if (!sb) break;
        const shooters = sb.soldiers.filter((s) => s.state === 'ready' || s.state === 'prone' || s.state === 'move');
        const vs = sb.vehicles.filter((v) => v.state !== 'wreck' && isCombatVehicle(v.cls));
        const count = 2 + Math.floor(r() * 4);
        for (let i = 0; i < count && shooters.length; i++) {
          const s = shooters[Math.floor(r() * shooters.length)]!;
          const p = victimPoint();
          if (!p) break;
          s.fireUntil = now + 1200 + r() * 2500;
          s.heading = Math.atan2(p[0] - s.x, p[1] - s.y);
          this.effect({ kind: 'tracer', x: s.x, y: s.y, x2: p[0], y2: p[1], t0: now + r() * 400, dur: 350, side: s.side, size: 1, seed: s.seed ^ e.id }, caps);
        }
        const v = vs[Math.floor(r() * vs.length)];
        const p = victimPoint();
        if (v && p) {
          v.turret = Math.atan2(p[0] - v.x, p[1] - v.y);
          v.fireUntil = now + 600;
          this.effect({ kind: 'flash', x: v.x, y: v.y, x2: p[0], y2: p[1], t0: now, dur: 180, side: v.side, size: v.cls === 'mbt' ? 3 : 1.5, seed: v.seed ^ e.id }, caps);
          this.effect({ kind: 'tracer', x: v.x, y: v.y, x2: p[0], y2: p[1], t0: now, dur: 250, side: v.side, size: 2, seed: e.id }, caps);
          this.effect({ kind: 'impact', x: p[0], y: p[1], x2: p[0], y2: p[1], t0: now + 250, dur: 1600, side: 2, size: v.cls === 'mbt' ? 2 : 1, seed: e.id }, caps);
        }
        if (tb) this.hit(tb, 1, p, 25, now, r);
        break;
      }
      case 'arty_fire':
      case 'counterbattery':
      case 'rocket_salvo': {
        if (sb) {
          for (const v of sb.vehicles) {
            if (v.state === 'wreck' || (v.cls !== 'spg' && v.cls !== 'mlrs')) continue;
            if (r() < 0.6) {
              v.fireUntil = now + 500;
              this.effect({ kind: v.cls === 'mlrs' ? 'rocket' : 'flash', x: v.x, y: v.y, x2: v.x + v.turret, y2: v.y, t0: now + r() * 1500, dur: v.cls === 'mlrs' ? 2500 : 250, side: v.side, size: 4, seed: v.seed ^ e.id }, caps);
            }
          }
        }
        if (e.type === 'counterbattery' && tb) this.wreck(tb, now, r, caps, true);
        break;
      }
      case 'arty_impact':
      case 'interdiction': {
        const n = Math.max(1, Math.min(6, e.magnitude));
        for (let i = 0; i < n; i++) {
          const p = victimPoint();
          if (!p) break;
          const t = now + i * (150 + r() * 400);
          this.effect({ kind: 'impact', x: p[0], y: p[1], x2: p[0], y2: p[1], t0: t, dur: 2500, side: 2, size: 3, seed: e.id * 7 + i }, caps);
          this.effect({ kind: 'smoke', x: p[0], y: p[1], x2: p[0], y2: p[1], t0: t, dur: 9000, side: 2, size: 3, seed: e.id * 7 + i }, caps);
          this.takeCover(p[0], p[1], 45, now);
          if (tb) this.hit(tb, Math.ceil(tb.pendingHits / n), p, 35, t, r);
        }
        break;
      }
      case 'infantry_losses': {
        if (tb) this.hit(tb, Math.max(1, Math.round(e.magnitude * tb.scale)), victimPoint(), 400, now, r);
        break;
      }
      case 'drone_hit': {
        const target = tb?.vehicles.find((v) => v.state !== 'wreck' && tb.pendingWrecks > 0) ?? null;
        const p = target ? ([target.x, target.y] as [number, number]) : victimPoint();
        if (!p) break;
        this.effect({ kind: 'drone', x: p[0] - 120 + r() * 240, y: p[1] - 120 + r() * 240, x2: p[0], y2: p[1], t0: now, dur: 2200, side: 2, size: 1, seed: e.id }, caps);
        this.effect({ kind: 'impact', x: p[0], y: p[1], x2: p[0], y2: p[1], t0: now + 2200, dur: 1500, side: 2, size: 1.5, seed: e.id }, caps);
        if (tb && !target) this.hit(tb, Math.min(2, tb.pendingHits), p, 12, now + 2200, r);
        break;
      }
      case 'vehicle_destroyed':
      case 'mine': {
        if (tb) this.wreck(tb, now, r, caps, e.type === 'vehicle_destroyed');
        break;
      }
      case 'smoke': {
        const p = at ?? (tb ? [tb.x, tb.y] : undefined);
        if (p) for (let i = 0; i < 4; i++) this.effect({ kind: 'smoke', x: p[0] + (r() - 0.5) * 300, y: p[1] + (r() - 0.5) * 300, x2: 0, y2: 0, t0: now + i * 300, dur: 30_000, side: 2, size: 8, seed: e.id + i }, caps);
        break;
      }
      case 'drone_down': {
        const p = victimPoint();
        if (p) this.effect({ kind: 'drone', x: p[0], y: p[1], x2: p[0] + 40, y2: p[1] + 20, t0: now, dur: 1500, side: 2, size: 1, seed: e.id }, caps);
        break;
      }
      default:
        break;
    }
  }

  /** Show up to n of a battalion's pending hits on soldiers near a point (exposed ones first). */
  private hit(b: Battalion, n: number, p: readonly [number, number] | undefined, radius: number, at: number, r: () => number): void {
    let k = Math.min(n, b.pendingHits);
    if (k <= 0) return;
    const live = b.soldiers.filter((s) => s.state === 'ready' || s.state === 'prone' || s.state === 'move');
    const exposure = (s: Soldier) => (s.state === 'move' ? 0 : 40) + (s.pose === 'prone' ? 30 : 0);
    live.sort((a, c) => {
      const da = p ? Math.hypot(a.x - p[0], a.y - p[1]) : 0;
      const dc = p ? Math.hypot(c.x - p[0], c.y - p[1]) : 0;
      return da + exposure(a) - (dc + exposure(c)) || a.id - c.id;
    });
    for (const s of live) {
      if (k <= 0) break;
      if (p && Math.hypot(s.x - p[0], s.y - p[1]) > radius && k < n) break;
      this.casualty(b, s, at, r);
      k--;
    }
  }

  /** One hit: killed, wounded or missing in the shares of section 28.2, counted per battalion. */
  private casualty(b: Battalion, s: Soldier, at: number, r: () => number): void {
    b.pendingHits--;
    b.hits++;
    const h = b.hits;
    const killed = Math.round(h * CAS.killedShare) > Math.round((h - 1) * CAS.killedShare);
    const wounded = !killed && Math.round(h * CAS.woundedShare) > Math.round((h - 1) * CAS.woundedShare);
    s.fireUntil = 0;
    s.blood = this.settings.blood && (killed || wounded);
    if (killed) {
      s.state = 'fallen';
      s.pose = 'down';
      s.fellAt = this.gameMin;
      s.seen = this.gameMin;
      s.tx = s.x;
      s.ty = s.y;
    } else if (wounded) {
      s.state = 'wounded';
      s.pose = 'down';
      s.until = at + 3000 + r() * 5000;
      s.tx = s.x;
      s.ty = s.y;
    } else {
      // Missing: lost from sight towards the rear.
      s.state = 'missing';
      s.pose = 'stand';
      const [x, y] = this.place(b, s.ox + (r() - 0.5) * 200, -700);
      s.tx = x;
      s.ty = y;
    }
    if (s.blood) this.effect({ kind: 'blood', x: s.x, y: s.y, x2: s.x, y2: s.y, t0: at, dur: 600_000, side: s.side, size: 1, seed: s.seed }, { soldiers: 0, vehicles: 0, effects: 1e9 });
  }

  private wreck(b: Battalion, now: number, r: () => number, caps: Caps, fire: boolean): void {
    if (b.pendingWrecks <= 0) return;
    const live = b.vehicles.filter((v) => v.state !== 'wreck');
    // Combat vehicles in front are hit first.
    live.sort((a, c) => (isCombatVehicle(c.cls) ? 1 : 0) - (isCombatVehicle(a.cls) ? 1 : 0) || c.oy - a.oy || a.id - c.id);
    const v = live[0];
    if (!v) return;
    b.pendingWrecks--;
    v.state = 'wreck';
    v.tx = v.x;
    v.ty = v.y;
    v.burnUntil = now + 60_000 + r() * 90_000;
    this.effect({ kind: 'impact', x: v.x, y: v.y, x2: v.x, y2: v.y, t0: now, dur: 2000, side: 2, size: 3, seed: v.seed }, caps);
    if (fire) this.effect({ kind: 'fire', x: v.x, y: v.y, x2: v.x, y2: v.y, t0: now, dur: v.burnUntil - now, side: 2, size: 2, seed: v.seed }, caps);
    this.effect({ kind: 'smoke', x: v.x, y: v.y, x2: v.x, y2: v.y, t0: now, dur: v.burnUntil - now, side: 2, size: 4, seed: v.seed }, caps);
  }

  private takeCover(x: number, y: number, radius: number, now: number): void {
    for (const s of this.soldiers) {
      if ((s.state === 'ready' || s.state === 'move') && Math.hypot(s.x - x, s.y - y) < radius) {
        s.state = 'prone';
        s.pose = 'prone';
        s.until = now + 6000 + (s.seed % 9000);
      }
    }
  }

  private effect(e: Effect, caps: Caps): void {
    if (this.effects.length >= caps.effects) return;
    this.effects.push(e);
  }

  private gameMin = 0;

  /**
   * Advance the scene to real time `now` (ms) and game time `gameMin` (minutes). `inView` says
   * whether a point is on screen, for the rule that the fallen are never removed while seen.
   */
  update(now: number, gameMin: number, inView: (x: number, y: number) => boolean, caps: Caps): void {
    const dt = Math.min(0.25, Math.max(0, (now - (this.lastNow || now)) / 1000));
    this.lastNow = now;
    this.gameMin = gameMin;
    while (this.queue.length && this.queue[0]!.at <= now) this.fire(this.queue.shift()!.e, now, caps);
    for (let i = this.leftovers.length - 1; i >= 0; i--) {
      const l = this.leftovers[i]!;
      if (l.at > now) continue;
      this.leftovers.splice(i, 1);
      const b = this.bns.get(l.key);
      if (!b) continue;
      if (l.wreck) this.wreck(b, now, this.rand, caps, true);
      else if (b.pendingHits > 0) {
        const live = b.soldiers.filter((s) => s.state === 'ready' || s.state === 'prone' || s.state === 'move');
        const s = live[Math.floor(this.rand() * live.length)];
        if (s) this.casualty(b, s, now, this.rand);
      }
    }
    this.ambient(now, caps);
    for (const b of this.bns.values()) this.act(b, now, dt);
    for (const v of this.vehicles) {
      if (v.state === 'wreck') continue;
      const d = Math.hypot(v.tx - v.x, v.ty - v.y);
      if (d > 0.5) {
        const step = Math.min(d, VEHICLE_SPEED * dt);
        v.heading = Math.atan2(v.tx - v.x, v.ty - v.y);
        v.x += ((v.tx - v.x) / d) * step;
        v.y += ((v.ty - v.y) / d) * step;
        v.state = 'move';
      } else v.state = 'ready';
    }
    for (const s of this.soldiers) if (s.state === 'fallen' && inView(s.x, s.y)) s.seen = gameMin;
    this.trimFallen(gameMin, inView);
    // Effects that are over.
    for (let i = this.effects.length - 1; i >= 0; i--) if (this.effects[i]!.t0 + this.effects[i]!.dur < now) this.effects.splice(i, 1);
    this.rebuildLists();
  }

  /** Small-arms fire that the simulation does not count: the choreography's own seed. */
  private ambient(now: number, caps: Caps): void {
    if (now < this.ambientAt) return;
    this.ambientAt = now + 250;
    const fighting = [...this.bns.values()].filter((b) => b.fighting);
    if (!fighting.length) return;
    for (let k = 0; k < 2; k++) {
      const b = fighting[Math.floor(this.rand() * fighting.length)]!;
      const live = b.soldiers.filter((s) => s.state === 'ready' || s.state === 'prone');
      const s = live[Math.floor(this.rand() * live.length)];
      if (!s) continue;
      const dist = 150 + this.rand() * 350;
      const spread = (this.rand() - 0.5) * 0.5;
      const ang = Math.atan2(b.fx, b.fy) + spread;
      s.fireUntil = now + 800 + this.rand() * 1500;
      s.heading = ang;
      this.effect({ kind: 'tracer', x: s.x, y: s.y, x2: s.x + Math.sin(ang) * dist, y2: s.y + Math.cos(ang) * dist, t0: now, dur: 300, side: s.side, size: 1, seed: s.seed ^ Math.floor(now) }, caps);
    }
  }

  /** States of one battalion's soldiers: movement, cover, and the care of the wounded. */
  private act(b: Battalion, now: number, dt: number): void {
    const back = this.place(b, 0, -80);
    const rear = this.place(b, 0, -700);
    for (const s of b.soldiers) {
      switch (s.state) {
        case 'prone':
          if (now > s.until) {
            s.state = 'ready';
            s.pose = b.attacking && b.fighting ? 'stand' : 'kneel';
          }
          break;
        case 'wounded':
          if (s.buddy < 0 && now > s.until) {
            // The nearest comrade comes to drag him into cover.
            let best: Soldier | undefined;
            let bd = 80;
            for (const c of b.soldiers) {
              if (c.state !== 'ready' && c.state !== 'prone') continue;
              const d = Math.hypot(c.x - s.x, c.y - s.y);
              if (d < bd) {
                bd = d;
                best = c;
              }
            }
            if (best) {
              best.state = 'helping';
              best.buddy = s.id;
              best.pose = 'stand';
              best.tx = s.x;
              best.ty = s.y;
              s.buddy = best.id;
            } else {
              // Nobody near: he crawls back on his own.
              s.tx = back[0];
              s.ty = back[1];
            }
          }
          break;
        case 'helping': {
          const w = b.soldiers.find((x) => x.id === s.buddy);
          if (!w || w.state === 'gone') {
            s.state = 'ready';
            s.buddy = -1;
            [s.tx, s.ty] = this.place(b, s.ox, s.oy);
            break;
          }
          if (Math.hypot(s.x - w.x, s.y - w.y) < 2 && w.state === 'wounded') {
            // Drag him back to cover, give first aid, then take him to the rear.
            w.state = 'evac';
            w.until = now + 10_000;
            w.tx = back[0];
            w.ty = back[1];
            s.tx = back[0];
            s.ty = back[1];
          }
          if (w.state === 'evac') {
            s.x = w.x + 0.8;
            s.y = w.y + 0.8;
          }
          break;
        }
        case 'evac':
          if (Math.hypot(s.x - back[0], s.y - back[1]) < 3 && now > s.until) {
            s.tx = rear[0];
            s.ty = rear[1];
          }
          if (Math.hypot(s.x - rear[0], s.y - rear[1]) < 5) {
            s.state = 'gone';
            const h = b.soldiers.find((x) => x.id === s.buddy);
            if (h) {
              h.state = 'ready';
              h.buddy = -1;
              [h.tx, h.ty] = this.place(b, h.ox, h.oy);
            }
          }
          break;
        case 'missing':
          if (Math.hypot(s.x - s.tx, s.y - s.ty) < 3) s.state = 'gone';
          break;
        default:
          break;
      }
      if (s.state === 'fallen' || s.state === 'gone') continue;
      const d = Math.hypot(s.tx - s.x, s.ty - s.y);
      const speed = s.state === 'wounded' ? 0.3 : s.state === 'evac' ? 0.9 : SOLDIER_SPEED;
      if (d > 0.3) {
        const step = Math.min(d, speed * dt);
        s.x += ((s.tx - s.x) / d) * step;
        s.y += ((s.ty - s.y) / d) * step;
        if (s.state !== 'wounded' && s.state !== 'evac') {
          s.heading = Math.atan2(s.tx - s.x, s.ty - s.y);
          if (s.state === 'ready') s.state = 'move';
          s.pose = 'stand';
        }
      } else if (s.state === 'move') {
        s.state = 'ready';
        s.pose = b.attacking && b.fighting ? 'kneel' : b.fighting ? 'kneel' : 'stand';
        s.heading = Math.atan2(b.fx, b.fy);
      }
      if (s.state === 'ready' && b.fighting && !b.attacking) s.pose = 'kneel';
    }
    b.soldiers = b.soldiers.filter((s) => s.state !== 'gone');
  }

  /**
   * At most maxFallen fallen in the scene, oldest first, never one the camera sees; and the
   * ones the camera has been away from for removeFallenAfterMin game minutes go.
   */
  private trimFallen(gameMin: number, inView: (x: number, y: number) => boolean): void {
    const all = this.fallen();
    const remove = new Set<Soldier>();
    if (gameMin >= 0) for (const s of all) if (!inView(s.x, s.y) && gameMin - s.seen >= CAS.removeFallenAfterMin) remove.add(s);
    let over = all.length - remove.size - CAS.maxFallen;
    if (over > 0) {
      const old = all.filter((s) => !remove.has(s) && !(gameMin >= 0 && inView(s.x, s.y))).sort((a, b) => a.fellAt - b.fellAt || a.id - b.id);
      for (const s of old) {
        if (over-- <= 0) break;
        remove.add(s);
      }
    }
    if (!remove.size) return;
    for (const s of remove) s.state = 'gone';
    for (let i = this.lingering.length - 1; i >= 0; i--) if (remove.has(this.lingering[i]!)) this.lingering.splice(i, 1);
    for (const b of this.bns.values()) b.soldiers = b.soldiers.filter((s) => !remove.has(s));
  }

  /** Whether a figure should be drawn under the current settings (section 28.6). */
  visible(s: Soldier): boolean {
    if (s.state === 'gone') return false;
    if (s.state === 'fallen' && this.settings.casualties === 'simplified') return false;
    return true;
  }
}

/** Living soldiers who still count for the battalion's men. */
export function alive(s: Soldier): boolean {
  return s.state === 'ready' || s.state === 'prone' || s.state === 'move' || s.state === 'helping';
}

/** The front anchor facing back: f:<target>:k in my province is f:<mine>:k in the target. */
function mirrorAnchor(anchor: string | null, myProvince: string): string | null {
  if (!anchor || !anchor.startsWith('f:')) return null;
  const parts = anchor.split(':');
  return `f:${myProvince}:${parts[2]}`;
}
