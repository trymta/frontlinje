// Turning combat events into effects on the map (docs/kamp.md, section 6). Pure functions with
// no Three.js or DOM, so tests can run them against a frozen game state.
//
// Rules for playback:
// - The events of one tick are spread over the time the next tick takes to play, by their
//   sub-tick, with a little jitter so it does not sound like a drum. The jitter and every other
//   graphics choice come from a generator seeded with the event id, never the game's seed.
// - Speed 1 and 2 show every event, speed 3 merges equal events, speed 4 and 5 show only the
//   pulse of each battle and icons for the important events.
// - Events outside the view are dropped. At most MAX_PER_TICK effects per tick; the rest are
//   merged away (important ones are kept first).

import type { CombatEvent, CombatEventType } from '../sim/types';

export type FxKind = 'flash' | 'impact' | 'smoke' | 'tracer' | 'rocket' | 'drone' | 'droneDown' | 'burst' | 'wreck' | 'ring' | 'icon' | 'pulse' | 'capture';
export type IconId = 'breakthrough' | 'line' | 'rout' | 'retreat' | 'surrender' | 'detected';
export const ICONS: readonly IconId[] = ['breakthrough', 'line', 'rout', 'retreat', 'surrender', 'detected'];

export interface Fx {
  kind: FxKind;
  /** Start time in ms on the playback clock. */
  at: number;
  /** Duration in ms (wrecks: game hours, see BattleFxLayer). */
  dur: number;
  x: number;
  y: number;
  /** End point for moving effects and tracers (equal to x, y otherwise). */
  x2: number;
  y2: number;
  /** Size in map units. */
  size: number;
  /** 0 = Ukraine, 1 = Russia, 2 = neither. */
  side: 0 | 1 | 2;
  icon?: IconId;
  /** Game tick of the event (wrecks stay six game hours). */
  tick: number;
  seed: number;
}

export interface PlaybackContext {
  /** Game speed 1–5. */
  speed: number;
  /** Real time one tick takes to play at this speed, ms. */
  tickMs: number;
  /** Playback time at which the first tick of the batch starts, ms. */
  start: number;
  firstTick: number;
  /** Visible area in map units [x0, y0, x1, y1]; events outside it are dropped. */
  view: readonly [number, number, number, number];
  /** Map units per km. */
  unitsPerKm: number;
  /** Position of an anchor (or of the province when anchor is null). */
  position: (province: string, anchor: string | null) => readonly [number, number] | undefined;
  /** Where a unit stands (one of its battalions), for tracers and fire from artillery places. */
  unitPosition: (unitId: string, salt: number) => readonly [number, number] | undefined;
  /** Side of a unit the player can see, or 2. */
  sideOf: (unitId: string | null) => 0 | 1 | 2;
}

export const MAX_PER_TICK = 400;

/** Small seeded generator (mulberry32). Graphics only. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const IMPORTANT: ReadonlySet<CombatEventType> = new Set(['line_lost', 'breakthrough', 'rout', 'retreat', 'surrender', 'buildup_detected']);

const ICON_OF: Partial<Record<CombatEventType, IconId>> = {
  line_lost: 'line',
  breakthrough: 'breakthrough',
  rout: 'rout',
  retreat: 'retreat',
  surrender: 'surrender',
  buildup_detected: 'detected',
};

export function isImportant(type: CombatEventType): boolean {
  return IMPORTANT.has(type);
}

/** Speed 3: equal events (type, place, tick) become one with the magnitudes added. */
export function mergeEqual(events: readonly CombatEvent[]): CombatEvent[] {
  const out = new Map<string, CombatEvent>();
  for (const e of events) {
    const key = `${e.type}|${e.tick}|${e.province}|${e.anchor}|${e.source}`;
    const m = out.get(key);
    if (m) out.set(key, { ...m, magnitude: m.magnitude + e.magnitude });
    else out.set(key, { ...e });
  }
  return [...out.values()];
}

/** Speed 4–5: important events and one pulse per battle and tick. */
export function pulsesOnly(events: readonly CombatEvent[]): CombatEvent[] {
  const out: CombatEvent[] = [];
  const pulsed = new Set<string>();
  for (const e of events) {
    if (IMPORTANT.has(e.type)) out.push(e);
    else if (e.battle && !pulsed.has(`${e.battle}|${e.tick}`)) {
      pulsed.add(`${e.battle}|${e.tick}`);
      // A synthetic pulse at the battle: magnitude carries how many events it stands for.
      out.push({ ...e, type: 'phase', anchor: null, province: e.battle, magnitude: -1 });
    }
  }
  return out;
}

/** Keep at most `max` events per tick: the important ones, then an even sample of the rest. */
export function capPerTick(events: readonly CombatEvent[], max = MAX_PER_TICK): CombatEvent[] {
  const byTick = new Map<number, CombatEvent[]>();
  for (const e of events) {
    let l = byTick.get(e.tick);
    if (!l) byTick.set(e.tick, (l = []));
    l.push(e);
  }
  const out: CombatEvent[] = [];
  for (const l of byTick.values()) {
    if (l.length <= max) {
      out.push(...l);
      continue;
    }
    const imp = l.filter((e) => IMPORTANT.has(e.type)).slice(0, max);
    const rest = l.filter((e) => !IMPORTANT.has(e.type));
    const room = max - imp.length;
    const step = rest.length / Math.max(1, room);
    out.push(...imp);
    for (let i = 0; i < room && Math.floor(i * step) < rest.length; i++) out.push(rest[Math.floor(i * step)]!);
  }
  return out;
}

function inView(v: PlaybackContext['view'], x: number, y: number, margin: number): boolean {
  return x >= v[0] - margin && x <= v[2] + margin && y >= v[1] - margin && y <= v[3] + margin;
}

/** Plan the effects for a batch of events. Never changes its inputs. */
export function planPlayback(events: readonly CombatEvent[], ctx: PlaybackContext): Fx[] {
  let list: readonly CombatEvent[] = events;
  if (ctx.speed >= 4) list = pulsesOnly(list);
  else if (ctx.speed === 3) list = mergeEqual(list);
  list = capPerTick(list);
  const km = ctx.unitsPerKm;
  const margin = 5 * km;
  const out: Fx[] = [];
  for (const e of list) {
    const rnd = mulberry32(e.id * 2654435761);
    const base = ctx.position(e.province, e.anchor);
    if (!base) continue;
    // Spread within ~0.8 km around the anchor so a position is not a single point.
    const x = base[0] + (rnd() - 0.5) * 1.6 * km;
    const y = base[1] + (rnd() - 0.5) * 1.6 * km;
    if (!inView(ctx.view, x, y, margin)) continue;
    const jitter = (rnd() - 0.5) * 0.15 * ctx.tickMs;
    const at = Math.max(ctx.start, ctx.start + (e.tick - ctx.firstTick) * ctx.tickMs + (e.subTick / 60) * ctx.tickMs + jitter);
    const side = ctx.sideOf(e.source ?? e.target);
    const fx = (kind: FxKind, dur: number, size: number, extra: Partial<Fx> = {}): void => {
      out.push({ kind, at, dur, x, y, x2: x, y2: y, size, side, tick: e.tick, seed: e.id, ...extra });
    };
    const drift = () => ({ x2: x + (0.4 + rnd()) * km, y2: y + (rnd() - 0.3) * 0.8 * km });
    switch (e.type) {
      case 'arty_fire':
        fx('flash', 160, 0.5 * km);
        fx('smoke', 1100, 0.6 * km, drift());
        break;
      case 'arty_impact':
      case 'interdiction':
        fx('impact', 650, (0.5 + 0.25 * Math.min(4, e.magnitude)) * km);
        fx('smoke', 2600, 0.9 * km, { ...drift(), at: at + 150 });
        break;
      case 'counterbattery':
        fx('impact', 700, 1.0 * km);
        fx('burst', 500, 0.6 * km, { at: at + 120 });
        break;
      case 'rocket_salvo': {
        const from = e.source ? ctx.unitPosition(e.source, 0) : undefined;
        fx('rocket', 900, 0.3 * km, from ? { x: from[0], y: from[1], x2: x, y2: y } : {});
        fx('impact', 650, 1.2 * km, { at: at + 900 });
        break;
      }
      case 'direct_fire': {
        const from = e.source ? ctx.unitPosition(e.source, e.id) : undefined;
        if (!from) break;
        for (let k = 0; k < 3; k++) {
          const dx = (rnd() - 0.5) * 0.6 * km;
          const dy = (rnd() - 0.5) * 0.6 * km;
          out.push({ kind: 'tracer', at: at + k * 70, dur: 220, x: from[0] + dx, y: from[1] + dy, x2: x + dx, y2: y + dy, size: 0.08 * km, side: ctx.sideOf(e.source), tick: e.tick, seed: e.id + k });
        }
        out.push({ kind: 'flash', at, dur: 120, x: from[0], y: from[1], x2: from[0], y2: from[1], size: 0.3 * km, side: ctx.sideOf(e.source), tick: e.tick, seed: e.id });
        break;
      }
      case 'drone_hit': {
        const a = rnd() * 6.283;
        const sx = x + Math.cos(a) * 2.5 * km;
        const sy = y + Math.sin(a) * 2.5 * km;
        fx('drone', 700, 0.18 * km, { x: sx, y: sy, x2: x, y2: y });
        fx('burst', 380, 0.45 * km, { at: at + 700 });
        break;
      }
      case 'drone_down': {
        const a = rnd() * 6.283;
        const sx = x + Math.cos(a) * 2.5 * km;
        const sy = y + Math.sin(a) * 2.5 * km;
        fx('droneDown', 900, 0.18 * km, { x: sx, y: sy, x2: (sx + x) / 2 + (rnd() - 0.5) * km, y2: (sy + y) / 2 + (rnd() - 0.5) * km });
        break;
      }
      case 'vehicle_destroyed':
        fx('burst', 500, 0.6 * km);
        fx('smoke', 3500, 0.7 * km, { ...drift(), at: at + 200 });
        fx('wreck', 6, 0.22 * km, { side: ctx.sideOf(e.target) });
        break;
      case 'vehicle_damaged':
        fx('burst', 350, 0.35 * km);
        fx('smoke', 1600, 0.4 * km, drift());
        break;
      case 'mine':
        fx('burst', 450, 0.55 * km);
        break;
      case 'smoke':
        fx('smoke', 6000, 2.2 * km, drift());
        break;
      case 'ew_on':
        fx('ring', 1600, 3 * km, { side: 2 });
        break;
      case 'position_taken':
        fx('capture', 900, 0.5 * km, { side: ctx.sideOf(e.source) });
        break;
      case 'phase':
        // A synthetic pulse (speed 4–5); real phase changes show in the battle panel.
        if (e.magnitude === -1) fx('pulse', Math.max(300, ctx.tickMs), 2.5 * km, { side: 2 });
        break;
      case 'infantry_losses':
        // Shown on the figure (fewer men), not as an effect.
        break;
      default: {
        const icon = ICON_OF[e.type];
        if (icon) {
          fx('ring', 1400, 2 * km);
          fx('icon', 2600, 1.4 * km, { icon });
        }
      }
    }
  }
  return out;
}
