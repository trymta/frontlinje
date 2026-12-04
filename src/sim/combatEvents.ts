// The combat event stream (docs/kamp.md, sections 6 and 11). The simulation writes what happened
// in combat each tick; the worker sends it to the main thread as a typed array and the map plays
// it back. Writing an event never draws from the game's random number generator: the time within
// the hour and the anchor come from a hash of the event id, so the outcome of a battle is the
// same whether or not anyone watches it.

import { COMBAT_EVENT_TYPES, type Battle, type BattleLogEntry, type CombatEvent, type CombatEventType, type GameState, type Side } from './types';

/** Integer hash (32-bit, from the murmur3 finaliser) for graphics choices. */
export function hash32(a: number, b = 0): number {
  let h = (Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** Events the battle panel lists in its log. */
const LOGGED: ReadonlySet<CombatEventType> = new Set([
  'vehicle_destroyed',
  'line_lost',
  'breakthrough',
  'rout',
  'surrender',
  'retreat',
  'buildup_detected',
  'phase',
  'counterbattery',
]);
const LOG_MAX = 40;

export interface NewEvent {
  battle: string | null;
  type: CombatEventType;
  source?: string | null;
  target?: string | null;
  province: string;
  anchor?: string | null;
  magnitude: number;
  equipment?: string;
  /** Side the event is about (for the log). Defaults to the attacker for battle events. */
  side?: Side;
}

/** Write a combat event; important ones also go to the battle's log. */
export function emit(state: GameState, e: NewEvent, battle?: Battle): CombatEvent {
  const id = state.nextCombatEventId++;
  const ev: CombatEvent = {
    id,
    tick: state.tick,
    subTick: hash32(id, state.seed) % 60,
    battle: e.battle,
    type: e.type,
    source: e.source ?? null,
    target: e.target ?? null,
    province: e.province,
    anchor: e.anchor ?? null,
    magnitude: e.magnitude,
  };
  if (e.equipment) ev.equipment = e.equipment;
  state.combatEvents.push(ev);
  if (battle && LOGGED.has(e.type)) {
    const entry: BattleLogEntry = {
      tick: ev.tick,
      subTick: ev.subTick,
      type: ev.type,
      side: e.side ?? battle.attacker,
      unit: ev.source ?? ev.target,
      magnitude: ev.magnitude,
    };
    if (ev.equipment) entry.equipment = ev.equipment;
    battle.log.push(entry);
    if (battle.log.length > LOG_MAX) battle.log.splice(0, battle.log.length - LOG_MAX);
  }
  return ev;
}

/** Pick one of n things for an event without touching the game's randomness. */
export function pick(state: GameState, n: number, salt: number): number {
  return n <= 0 ? 0 : hash32(state.nextCombatEventId * 31 + salt, state.tick) % n;
}

// ---------------------------------------------------------------------------
// Packing for the worker → main thread transfer (typed array plus a string table).

/** Ints per event in the packed buffer. */
export const EVENT_STRIDE = 11;

export interface PackedEvents {
  ints: Int32Array;
  strings: string[];
}

export function packEvents(events: readonly CombatEvent[]): PackedEvents {
  const strings: string[] = [];
  const index = new Map<string, number>();
  const str = (s: string | null | undefined): number => {
    if (s === null || s === undefined) return -1;
    let i = index.get(s);
    if (i === undefined) {
      i = strings.length;
      strings.push(s);
      index.set(s, i);
    }
    return i;
  };
  const ints = new Int32Array(events.length * EVENT_STRIDE);
  events.forEach((e, k) => {
    const o = k * EVENT_STRIDE;
    ints[o] = e.id;
    ints[o + 1] = e.tick;
    ints[o + 2] = e.subTick;
    ints[o + 3] = COMBAT_EVENT_TYPES.indexOf(e.type);
    ints[o + 4] = str(e.battle);
    ints[o + 5] = str(e.source);
    ints[o + 6] = str(e.target);
    ints[o + 7] = str(e.province);
    ints[o + 8] = str(e.anchor);
    ints[o + 9] = e.magnitude;
    ints[o + 10] = str(e.equipment);
  });
  return { ints, strings };
}

export function unpackEvents(p: PackedEvents): CombatEvent[] {
  const out: CombatEvent[] = [];
  const s = (i: number) => (i < 0 ? null : p.strings[i]!);
  for (let o = 0; o + EVENT_STRIDE <= p.ints.length; o += EVENT_STRIDE) {
    const ev: CombatEvent = {
      id: p.ints[o]!,
      tick: p.ints[o + 1]!,
      subTick: p.ints[o + 2]!,
      type: COMBAT_EVENT_TYPES[p.ints[o + 3]!]!,
      battle: s(p.ints[o + 4]!),
      source: s(p.ints[o + 5]!),
      target: s(p.ints[o + 6]!),
      province: s(p.ints[o + 7]!)!,
      anchor: s(p.ints[o + 8]!),
      magnitude: p.ints[o + 9]!,
    };
    const eq = s(p.ints[o + 10]!);
    if (eq) ev.equipment = eq;
    out.push(ev);
  }
  return out;
}
