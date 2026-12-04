// Fire from outside the battle (docs/kamp.md, section 5: Hvem som kan skyte inn i et slag).
//
// - Artillery with the Støtte mission fires into the nearest battle of its side within range.
// - Motbatteri hunts enemy artillery that fired in the last hours.
// - Interdiksjon fires at enemy formations moving within range.
// - Drone sorties in each battle go for targets by priority: vehicles moving, artillery that has
//   just fired, vehicles standing still, infantry in the open, infantry in positions.
// Aircraft and glide bombs need the air war (phase 5) and are not modelled yet.

import { BALANCE, type Balance } from './balance';
import { emit, pick } from './combatEvents';
import { ONE, divRound, isqrt, mulFx } from './fixed';
import { hasFoliage, isBadWeather, isNight, weatherAt } from './environment';
import { distanceKm10 } from './movement';
import { nextInt } from './rng';
import { UNIT_TYPE_STATS } from './unitTypes';
import { forestHidesFromDrones, addWear } from './wear';
import type { Battle, BattlePhase, GameState, Province, Side, Unit } from './types';

const otherSide = (s: Side): Side => (s === 'UA' ? 'RU' : 'UA');

/**
 * Distance in tenths of a km from where artillery stands (its province centre) to the near part
 * of a target province: centre to centre less the target's radius, since the fighting is at its
 * edge, not in its middle.
 */
export function rangeKm10(state: GameState, from: string, to: string): number {
  const p = state.provinces[to]!;
  const radius = isqrt(Math.floor((Math.floor(p.areaKm2) * 1_000_000) / 31_416));
  return Math.max(0, distanceKm10(state.provinces[from]!, p) - radius);
}

export function inArtilleryRange(state: GameState, from: string, to: string, b: Balance = BALANCE): boolean {
  return rangeKm10(state, from, to) <= b.support.artilleryRangeKm * 10;
}

function idle(u: Unit): boolean {
  return !u.move && !u.attack;
}

/**
 * Artillery formations that fire into each battle this tick from outside it, by battle province
 * and side. Each formation supports one battle: the nearest, then the lowest province id.
 */
export function assignSupport(state: GameState, battles: readonly string[], b: Balance = BALANCE): Map<string, Record<Side, Unit[]>> {
  const out = new Map<string, Record<Side, Unit[]>>();
  if (!battles.length) return out;
  const battleSet = new Set(battles);
  for (const id of Object.keys(state.units).sort()) {
    const u = state.units[id]!;
    if (u.type !== 'artillery' || u.mission !== 'support' || !idle(u)) continue;
    // Artillery standing in a province under attack defends it from inside the battle.
    if (battleSet.has(u.province)) continue;
    let best: string | null = null;
    let bestD = Infinity;
    for (const pid of battles) {
      const p = state.provinces[pid]!;
      const attacker = state.battles[pid]?.attacker;
      const mine = p.owner === u.side || attacker === u.side;
      if (!mine) continue;
      const d = rangeKm10(state, u.province, pid);
      if (d > b.support.artilleryRangeKm * 10) continue;
      if (d < bestD || (d === bestD && best !== null && pid < best)) {
        best = pid;
        bestD = d;
      }
    }
    if (!best) continue;
    let rec = out.get(best);
    if (!rec) out.set(best, (rec = { UA: [], RU: [] }));
    rec[u.side].push(u);
  }
  return out;
}

/** Hours since the formation's artillery last fired. */
export function hoursSinceFired(state: GameState, u: Unit): number {
  return state.tick - u.firedAt;
}

/**
 * Motbatteri and Interdiksjon, once per tick after the battles. Uses the game's random numbers,
 * in sorted unit order.
 */
export function stepArtilleryMissions(state: GameState, b: Balance = BALANCE): void {
  const s = b.support;
  const ids = Object.keys(state.units).sort();
  for (const id of ids) {
    const u = state.units[id];
    if (!u || u.type !== 'artillery' || !idle(u) || u.mission === 'support') continue;
    const enemy = otherSide(u.side);
    if (u.mission === 'counterbattery') {
      let target: Unit | null = null;
      let bestD = Infinity;
      for (const tid of ids) {
        const t = state.units[tid];
        if (!t || t.side !== enemy || t.type !== 'artillery') continue;
        if (state.tick - t.firedAt > s.counterbatteryWindowHours) continue;
        if (t.move?.legTo) continue;
        const d = rangeKm10(state, u.province, t.province);
        if (d > s.artilleryRangeKm * 10 || d >= bestD) continue;
        target = t;
        bestD = d;
      }
      if (!target) continue;
      u.firedAt = state.tick;
      emit(state, { battle: null, type: 'arty_fire', source: u.id, province: u.province, anchor: u.slots[0]?.anchor ?? null, magnitude: 2 });
      // Drones help find the target: the side's drone bonus adds to the chance.
      const chance = s.counterbatteryHitPct + b.combat.droneBonusPct[u.side];
      if (nextInt(state.rng, 100) < chance) {
        target.equipmentFill = Math.max(0, target.equipmentFill - s.counterbatteryEquipment);
        target.org = Math.max(0, target.org - s.counterbatteryOrg);
        addWear(state.provinces[target.province]!, b.wear.perArtilleryImpact * 2);
        emit(state, { battle: state.battles[target.province] ? target.province : null, type: 'counterbattery', source: u.id, target: target.id, province: target.province, anchor: target.slots[0]?.anchor ?? null, magnitude: 3, equipment: 'artillery', side: u.side }, state.battles[target.province]);
      } else emit(state, { battle: null, type: 'arty_impact', source: u.id, province: target.province, anchor: target.slots[0]?.anchor ?? null, magnitude: 2 });
    } else if (u.mission === 'interdiction') {
      let fired = false;
      for (const tid of ids) {
        const t = state.units[tid];
        if (!t || t.side !== enemy || !t.move) continue;
        const at = t.move.legTo ?? t.province;
        if (!inArtilleryRange(state, u.province, at, b) || !inArtilleryRange(state, u.province, t.province, b)) continue;
        const exposure = UNIT_TYPE_STATS[t.type].droneExposure;
        const loss = divRound(s.interdictionEquipmentPerHour * Math.max(20, exposure), 100);
        t.equipmentFill = Math.max(0, t.equipmentFill - loss);
        if (!fired) emit(state, { battle: null, type: 'arty_fire', source: u.id, province: u.province, anchor: u.slots[0]?.anchor ?? null, magnitude: 2 });
        emit(state, { battle: null, type: 'interdiction', source: u.id, target: t.id, province: at, magnitude: 2 });
        fired = true;
      }
      if (fired) u.firedAt = state.tick;
    }
  }
}

// ---------------------------------------------------------------------------
// Drones

/** Drone sorties a side flies in a battle this hour (before random rounding), ×ONE. */
export function sortiesPerHour(state: GameState, side: Side, province: string, b: Balance = BALANCE): number {
  let n = b.support.drones.sortiesPerHour[side] * ONE;
  if (isNight(state, b)) n = divRound(n * b.combat.thermalSharePct[side], 100);
  if (isBadWeather(weatherAt(state, province))) n = mulFx(n, b.combat.badWeatherDroneFactor);
  return n;
}

/** Hit chance of one sortie in percent. */
export function droneHitPct(targetSide: Side, p: Pick<Province, 'terrain' | 'wear'>, foliage: boolean, smoke: boolean, b: Balance = BALANCE): number {
  const d = b.support.drones;
  let pct = divRound(d.hitPct * (100 - d.ewPct[targetSide]), 100);
  if (foliage && forestHidesFromDrones(p.terrain, p.wear, b)) pct = divRound(pct * d.forestCover, ONE);
  if (smoke) pct = divRound(pct * d.smoke, ONE);
  return pct;
}

export interface DroneTarget {
  u: Unit;
  /** Attacker moving forward in the approach. */
  moving: boolean;
}

/** Target groups in priority order (docs/kamp.md, Dronesonen i detalj). */
export function droneTargetGroups(state: GameState, targets: readonly DroneTarget[]): Unit[][] {
  const heavy = (u: Unit) => UNIT_TYPE_STATS[u.type].heavy;
  const movingVehicles = targets.filter((t) => t.moving && heavy(t.u)).map((t) => t.u);
  const firedArtillery = targets.filter((t) => t.u.type === 'artillery' && state.tick - t.u.firedAt <= 1).map((t) => t.u);
  const standingVehicles = targets.filter((t) => !t.moving && heavy(t.u)).map((t) => t.u);
  const openInfantry = targets.filter((t) => t.moving && !heavy(t.u)).map((t) => t.u);
  const dugInfantry = targets.filter((t) => !t.moving && !heavy(t.u)).map((t) => t.u);
  return [movingVehicles, firedArtillery, standingVehicles, openInfantry, dugInfantry];
}

export interface DroneResult {
  sorties: number;
  hits: number;
  equipment: number;
  men: number;
}

/**
 * One hour of drone sorties by `side` in a battle. Losses go through `hit` so they are counted
 * with the battle's other losses.
 */
export function flySorties(
  state: GameState,
  battle: Battle,
  side: Side,
  targets: readonly DroneTarget[],
  phase: BattlePhase,
  hit: (u: Unit, men: number, equipment: number) => void,
  b: Balance = BALANCE,
): DroneResult {
  const d = b.support.drones;
  const res: DroneResult = { sorties: 0, hits: 0, equipment: 0, men: 0 };
  if (!targets.length || phase === 'buildup' || phase === 'decision') return res;
  const p = state.provinces[battle.province]!;
  const raw = sortiesPerHour(state, side, battle.province, b);
  // Random rounding of the fractional sortie.
  let n = Math.floor(raw / ONE);
  if (nextInt(state.rng, ONE) < raw - n * ONE) n += 1;
  n = Math.min(n, d.maxSortiesPerHour);
  const groups = droneTargetGroups(state, targets);
  const foliage = hasFoliage(state, b);
  const targetSide = otherSide(side);
  const smoke = phase === 'approach' && targetSide === battle.attacker && battle.attackType !== 'infiltration';
  const chance = droneHitPct(targetSide, p, foliage, smoke, b);
  for (let i = 0; i < n; i++) {
    const group = groups.find((g) => g.length)!;
    const u = group[nextInt(state.rng, group.length)]!;
    res.sorties += 1;
    const where = u.slots.length ? u.slots[pick(state, u.slots.length, 7)]!.anchor : null;
    const at = u.slots.length ? u.slotsProvince : u.province;
    if (nextInt(state.rng, 100) < chance) {
      res.hits += 1;
      const isHeavy = UNIT_TYPE_STATS[u.type].heavy;
      const eq = divRound(d.equipmentPerHit * UNIT_TYPE_STATS[u.type].droneExposure, 100);
      const men = isHeavy ? 0 : d.menPerHit;
      hit(u, men, eq);
      res.equipment += eq;
      res.men += men;
      emit(state, { battle: battle.province, type: 'drone_hit', source: null, target: u.id, province: at, anchor: where, magnitude: 1, side }, battle);
      if (isHeavy) {
        const destroyed = pick(state, 100, 11) < d.destroyedPct;
        emit(state, { battle: battle.province, type: destroyed ? 'vehicle_destroyed' : 'vehicle_damaged', source: null, target: u.id, province: at, anchor: where, magnitude: 1, equipment: u.type, side: targetSide }, battle);
      }
    } else {
      // Missed: shot down, or turned away by EW (1 = shot down, 2 = jammed).
      emit(state, { battle: battle.province, type: 'drone_down', target: u.id, province: at, anchor: where, magnitude: 1 + pick(state, 2, 13), side }, battle);
    }
  }
  battle.sorties[side] += res.sorties;
  battle.droneHits[side] += res.hits;
  return res;
}
