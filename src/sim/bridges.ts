// Bridges and dams as objects with a condition (chapter 5 in docs/spilldesign.md and chapter 62
// in docs/spilldesign2.md). Every bridge on a river border is its own object: it can be hit,
// blown and repaired, and movement over the border reads its condition.
//
//   condition 50–100 %: open, full capacity
//   condition 1–49 %:   half capacity, light vehicles only (heavy units pay the river delay)
//   condition 0 %:      closed
//   repair: 14 days for light damage up to 90 days from 0 %, linear in the damage, while the
//           same side holds both ends and neither end is in battle

import { BALANCE, type Balance } from './balance';
import { clamp, divRound } from './fixed';
import type { MapBridge } from './mapTypes';
import type { Bridge, GameState, Side } from './types';

export function bridgeFromMap(m: MapBridge, b: Balance = BALANCE): Bridge {
  return {
    id: m.id,
    kind: m.kind,
    river: m.river,
    a: m.a,
    b: m.b,
    x: m.x,
    y: m.y,
    road: m.road,
    condition: 100,
    capacity: b.bridges.capacity[m.road],
    repair: null,
  };
}

/** Whether a unit can drive over the bridge: closed at 0 %, light vehicles only under 50 %. */
export function bridgeUsable(br: Bridge | undefined, heavy: boolean, b: Balance = BALANCE): boolean {
  if (!br || br.condition <= 0) return false;
  return !heavy || br.condition >= b.bridges.halfBelow;
}

/** Capacity now: full, half under 50 %, none at 0 %. */
export function bridgeCapacity(br: Bridge, b: Balance = BALANCE): number {
  if (br.condition <= 0) return 0;
  return br.condition < b.bridges.halfBelow ? Math.floor(br.capacity / 2) : br.capacity;
}

/** Hours to repair a bridge from this condition to 100 %. */
export function repairHours(condition: number, b: Balance = BALANCE): number {
  const { repairDaysMin: lo, repairDaysMax: hi } = b.bridges;
  return divRound((lo * 100 + (hi - lo) * (100 - clamp(condition, 0, 100))) * 24, 100);
}

/** Damage a bridge by `amount` percentage points (strikes, demolition). Restarts any repair. */
export function damageBridge(state: GameState, id: string, amount: number): void {
  const br = state.bridges[id];
  if (!br) throw new Error(`unknown bridge ${id}`);
  br.condition = clamp(br.condition - amount, 0, 100);
  br.repair = null;
  state.eventLog.push({ tick: state.tick, key: br.condition === 0 ? 'event.bridgeDestroyed' : 'event.bridgeDamaged', params: { bridge: id, condition: br.condition } });
}

/** A side may blow a bridge if it holds one of the two ends. */
export function canDemolish(state: GameState, side: Side, id: string): boolean {
  const br = state.bridges[id];
  if (!br || br.condition <= 0) return false;
  return state.provinces[br.a]?.owner === side || state.provinces[br.b]?.owner === side;
}

/** Repairs, one tick. */
export function stepBridges(state: GameState): void {
  for (const id of Object.keys(state.bridges).sort()) {
    const br = state.bridges[id]!;
    if (br.condition >= 100) continue;
    const pa = state.provinces[br.a];
    const pb = state.provinces[br.b];
    if (!pa || !pb || pa.owner !== pb.owner || state.battles[br.a] || state.battles[br.b]) continue;
    if (!br.repair) br.repair = { from: br.condition, elapsed: 0, total: repairHours(br.condition) };
    br.repair.elapsed += 1;
    const r = br.repair;
    br.condition = r.elapsed >= r.total ? 100 : r.from + Math.floor(((100 - r.from) * r.elapsed) / r.total);
    if (br.condition >= 100) {
      br.condition = 100;
      br.repair = null;
      state.eventLog.push({ tick: state.tick, key: 'event.bridgeRepaired', params: { bridge: id } });
    }
  }
}
