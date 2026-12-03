// Movement from province to province (docs/design.md, Formler og startverdier: Bevegelse).
//
//   hours = distance_km / (speed_km_per_day × terrain × road × season × weather) × 24
//   river: +48 hours without a bridge (pontoon bridges come with engineers)
//
// The distance is between the centres of the two provinces. Half of it is in the province
// the unit leaves and half in the one it enters, each with its own terrain.
// Road: if a main road (OpenStreetMap motorway, trunk, primary or secondary) crosses the
// border, the whole leg uses that road's factor and the mud season does not slow it.
// Otherwise each half uses the local roads of its province (roadQuality, at most "poor road").
// A river border costs the river delay unless a road crosses it on a bridge or dam.
// All times are integers in hundredths of an hour (one tick = 100).

import { BALANCE, type Balance } from './balance';
import { ONE, divRound, isqrt, mulFx } from './fixed';
import { findPath, type PathResult } from './pathfinding';
import { dateAtTick } from './time';
import type { GameState, Movement, Neighbor, Province, ProvinceStatic, RoadClass, Side, Terrain, Unit } from './types';
import { UNIT_TYPE_STATS } from './unitTypes';

/** Map units per kilometre in map.json (coordUnitsPerKm). Checked by a test. */
export const COORD_UNITS_PER_KM = 10;
/** Hundredths of an hour per tick. */
export const TICK_CENTIHOURS = 100;

export type Season = 'normal' | 'winter' | 'mud';

export function seasonOfMonth(month: number, b: Balance = BALANCE): Season {
  if (b.movement.mudMonths.includes(month)) return 'mud';
  if (b.movement.winterMonths.includes(month)) return 'winter';
  return 'normal';
}

/** Distance between two province centres in tenths of a kilometre (rounded down). */
export function distanceKm10(a: Pick<ProvinceStatic, 'center'>, b: Pick<ProvinceStatic, 'center'>): number {
  const dx = a.center[0] - b.center[0];
  const dy = a.center[1] - b.center[1];
  return Math.floor((isqrt(dx * dx + dy * dy) * 10) / COORD_UNITS_PER_KM);
}

/**
 * Road factor from roadQuality (0–100): 0 is off road (0.5), 50 is a poor road (0.7) and
 * 100 a good road (1.0), linear in between.
 */
export function roadFactor(roadQuality: number, b: Balance = BALANCE): number {
  const { good, poor, offRoad } = b.movement.road;
  if (roadQuality >= 50) return poor + divRound((good - poor) * (roadQuality - 50), 50);
  return offRoad + divRound((poor - offRoad) * roadQuality, 50);
}

/**
 * Season factor. The mud season only slows the part of the move that is off road, which is
 * the share (100 − roadQuality) %.
 */
export function seasonFactor(season: Season, roadQuality: number, b: Balance = BALANCE): number {
  const s = b.movement.season;
  if (season === 'winter') return s.winter;
  if (season === 'mud') return ONE - divRound((ONE - s.mud) * (100 - roadQuality), 100);
  return s.normal;
}

/** Road factor for a move along a main road of the given class. */
export function mainRoadFactor(road: RoadClass, b: Balance = BALANCE): number {
  return b.movement.road[road];
}

/** The local roads of a province count at most as a poor road. */
export function localRoadFactor(roadQuality: number, b: Balance = BALANCE): number {
  return roadFactor(Math.min(roadQuality, 50), b);
}

/** What a leg needs to know about the border it crosses. */
export type Edge = Pick<Neighbor, 'river' | 'road' | 'bridge'>;

export function terrainFactor(terrain: Terrain, b: Balance = BALANCE): number {
  return b.movement.terrain[terrain];
}

/** Product terrain × road × season × weather for one half of a leg, fixed point. */
export function provinceFactor(
  p: Pick<ProvinceStatic, 'terrain' | 'roadQuality'>,
  season: Season,
  road: RoadClass | undefined = undefined,
  b: Balance = BALANCE,
): number {
  const r = road ? mainRoadFactor(road, b) : localRoadFactor(p.roadQuality, b);
  const s = seasonFactor(season, road ? 100 : p.roadQuality, b);
  const f = mulFx(mulFx(terrainFactor(p.terrain, b), r), s);
  return Math.max(1, mulFx(f, b.movement.weather.clear));
}

/** Best possible factor (terrain × road × season × weather), for the A* heuristic. */
export function maxFactor(b: Balance = BALANCE): number {
  const m = b.movement;
  const best = (o: Record<string, number>) => Math.max(...Object.values(o));
  return mulFx(mulFx(mulFx(best(m.terrain), best(m.road)), best(m.season)), best(m.weather));
}

/** Whether a leg over this border pays the river delay. */
export function riverDelay(edge: Edge | undefined): boolean {
  return !!edge?.river && !edge.bridge;
}

type LegProvince = Pick<ProvinceStatic, 'center' | 'terrain' | 'roadQuality'>;

/**
 * Time for one leg in hundredths of an hour.
 * cost = d/2 × 24 / (v × f1) + d/2 × 24 / (v × f2) + river, with d in km and v in km/day.
 */
export function legCentihours(
  from: LegProvince,
  to: LegProvince,
  speedKmDay: number,
  season: Season,
  edge: Edge | undefined,
  b: Balance = BALANCE,
): number {
  const d = distanceKm10(from, to);
  const f1 = provinceFactor(from, season, edge?.road, b);
  const f2 = provinceFactor(to, season, edge?.road, b);
  // d is in tenths of a km: d/10/2 × 24 × 100 × ONE / (v × f) = d × 120 × ONE / (v × f).
  const travel = divRound(d * 120 * ONE * (f1 + f2), speedKmDay * f1 * f2);
  const crossing = riverDelay(edge) ? b.movement.riverHoursNoBridge * 100 : 0;
  return Math.max(1, travel + crossing);
}

/**
 * Lower bound on the time from one province to another at the given speed: the straight
 * line at the best possible factor, less 5 % for rounding. Used as the A* heuristic.
 */
export function minCentihours(
  from: Pick<ProvinceStatic, 'center'>,
  to: Pick<ProvinceStatic, 'center'>,
  speedKmDay: number,
  b: Balance = BALANCE,
): number {
  return Math.floor((distanceKm10(from, to) * 240 * 95 * ONE) / (speedKmDay * 100 * maxFactor(b)));
}

/** Whether units of a side may enter a province (phase 2: only provinces the side holds). */
export function canEnter(p: Province, side: Side): boolean {
  return p.owner === side;
}

export function unitSpeed(u: Unit): number {
  return UNIT_TYPE_STATS[u.type].speedKmDay;
}

export function currentSeason(state: GameState): Season {
  return seasonOfMonth(dateAtTick(state.startDate, state.tick).month);
}

/** Fastest route for a unit from a province to a target, with the season as it is now. */
export function routeFor(state: GameState, side: Side, speedKmDay: number, from: string, target: string): PathResult | null {
  const provinces = state.provinces;
  const goal = provinces[target];
  if (!goal || !provinces[from]) return null;
  const season = currentSeason(state);
  return findPath(from, target, {
    neighbors: (id) => provinces[id]!.neighbors,
    passable: (id) => canEnter(provinces[id]!, side),
    cost: (a, c, edge) => legCentihours(provinces[a]!, provinces[c]!, speedKmDay, season, edge),
    heuristic: (id) => minCentihours(provinces[id]!, goal, speedKmDay),
  });
}

/**
 * Give a unit a move order. A unit that is half way into a province either carries on or
 * turns back, whichever gets it to the target sooner. Returns false if there is no route.
 */
export function orderMove(state: GameState, unit: Unit, target: string): boolean {
  if (!state.provinces[target]) return false;
  const speed = unitSpeed(unit);
  const m = unit.move;
  if (!m || m.legTo === null) {
    const r = routeFor(state, unit.side, speed, unit.province, target);
    if (!r) return false;
    unit.move = r.path.length ? { target, legTo: null, legTotal: 0, legElapsed: 0, returning: false, path: r.path } : null;
    return true;
  }
  // Mid-leg: legElapsed is how far the unit is from its own province towards legTo.
  const back = routeFor(state, unit.side, speed, unit.province, target);
  const fwd = canEnter(state.provinces[m.legTo]!, unit.side) ? routeFor(state, unit.side, speed, m.legTo, target) : null;
  const backCost = back ? m.legElapsed + back.cost : Infinity;
  const fwdCost = fwd ? m.legTotal - m.legElapsed + fwd.cost : Infinity;
  if (!back && !fwd) return false;
  if (fwdCost <= backCost) {
    m.returning = false;
    m.path = fwd!.path;
  } else {
    m.returning = true;
    m.path = back!.path;
  }
  m.target = target;
  return true;
}

/** Cancel a move: turn back if less than half the leg is done, otherwise finish the leg. */
export function stopMove(unit: Unit): void {
  const m = unit.move;
  if (!m) return;
  if (m.legTo === null) {
    unit.move = null;
    return;
  }
  m.path = [];
  if (!m.returning && m.legElapsed * 2 < m.legTotal) m.returning = true;
  m.target = m.returning ? unit.province : m.legTo;
}

function startNextLeg(state: GameState, unit: Unit, m: Movement): boolean {
  const next = m.path[0];
  if (next === undefined) return false;
  const p = state.provinces[next];
  if (!p || !canEnter(p, unit.side)) return false; // the province changed hands: stop here
  m.path.shift();
  m.legTo = next;
  m.legElapsed = 0;
  const from = state.provinces[unit.province]!;
  const edge = from.neighbors.find((nb) => nb.id === next);
  m.legTotal = legCentihours(from, p, unitSpeed(unit), currentSeason(state), edge);
  return true;
}

/** Advance one unit by one tick of movement. Time left over at the end of a leg carries on. */
export function stepUnitMovement(state: GameState, unit: Unit): void {
  let budget = TICK_CENTIHOURS;
  while (budget > 0 && unit.move) {
    const m = unit.move;
    if (m.legTo === null && !startNextLeg(state, unit, m)) {
      unit.move = null;
      break;
    }
    if (m.returning) {
      const use = Math.min(budget, m.legElapsed);
      m.legElapsed -= use;
      budget -= use;
      if (m.legElapsed === 0) {
        m.legTo = null;
        m.returning = false;
        if (!m.path.length) unit.move = null;
      }
    } else {
      const use = Math.min(budget, m.legTotal - m.legElapsed);
      m.legElapsed += use;
      budget -= use;
      if (m.legElapsed >= m.legTotal) {
        unit.province = m.legTo!;
        m.legTo = null;
        m.legElapsed = 0;
        m.legTotal = 0;
        if (!m.path.length) unit.move = null;
      }
    }
  }
}

/** Sorted unit ids, the fixed order every system walks the units in. */
export function unitIds(state: GameState): string[] {
  return Object.keys(state.units).sort();
}

export function stepMovement(state: GameState): void {
  for (const id of unitIds(state)) stepUnitMovement(state, state.units[id]!);
}

/** Hundredths of an hour until the unit reaches its target, at the current season. */
export function remainingCentihours(state: GameState, unit: Unit): number {
  const m = unit.move;
  if (!m) return 0;
  const season = currentSeason(state);
  const speed = unitSpeed(unit);
  let total = 0;
  let at = unit.province;
  if (m.legTo !== null) {
    if (m.returning) total += m.legElapsed;
    else {
      total += m.legTotal - m.legElapsed;
      at = m.legTo;
    }
  }
  for (const next of m.path) {
    const from = state.provinces[at]!;
    const edge = from.neighbors.find((nb) => nb.id === next);
    total += legCentihours(from, state.provinces[next]!, speed, season, edge);
    at = next;
  }
  return total;
}
