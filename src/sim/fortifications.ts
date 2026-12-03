// Trenches, minefields and anti-tank obstacles (chapter 4 in docs/spilldesign.md).
//
//   dig points per day = (combat battalions × 2 + engineer battalions × 10) × ground × under fire
//   ground:    normal 1.0 · city 0.8 · frozen 0.5 · marsh 0.3
//   under fire 0.5 when the province is in battle
//   thresholds (total): level 1: 20 · 2: 60 · 3: 140 · 4: 300 · 5: 600; marsh at most level 2
//
// Levels are stored in hundredths (0–500) and grow once a day by the points of the units that
// are dug in. Engineers also lay mines and obstacles. Trenches without units lose 0.1 level a
// week (twice that in the mud season).

import { BALANCE, type Balance } from './balance';
import { divRound, mulFx } from './fixed';
import { isFrozen, isMudSeason, localHour } from './environment';
import { battalionsOf, engineersOf } from './combat';
import { unitIds } from './movement';
import type { GameState, Province, Unit } from './types';

/** Points needed from level k to k + 1 (k = 0–4). */
export function levelSpan(k: number, b: Balance = BALANCE): number {
  const t = b.fortifications.thresholds;
  return t[k]! - (k > 0 ? t[k - 1]! : 0);
}

/**
 * Add dig points to a level in hundredths: the points fill the current level's span and run
 * over into the next ones, up to `max` levels.
 */
export function addPoints(levelH: number, points: number, maxLevel: number, b: Balance = BALANCE): number {
  let lv = levelH;
  let left = points * 100; // points × 100 so the arithmetic stays in integers
  while (left > 0 && lv < maxLevel * 100) {
    const k = Math.floor(lv / 100);
    const span = levelSpan(k, b);
    const toNext = (k + 1) * 100 - lv; // hundredths of a level to the next whole level
    const cost = toNext * span; // points × 100 for that
    if (left >= cost) {
      lv += toNext;
      left -= cost;
    } else {
      lv += Math.floor(left / span);
      left = 0;
    }
  }
  return Math.min(lv, maxLevel * 100);
}

/** Dig points per day for these units in this province (chapter 4). */
export function digPointsPerDay(units: readonly Unit[], p: Pick<Province, 'terrain'>, frozen: boolean, inBattle: boolean, b: Balance = BALANCE): number {
  const f = b.fortifications;
  let raw = 0;
  for (const u of units) {
    const eng = u.type === 'engineer' ? battalionsOf(u) : engineersOf(u);
    raw += (battalionsOf(u) - eng) * f.combatBattalionPoints + eng * f.engineerBattalionPoints;
  }
  const g = f.ground;
  const ground = p.terrain === 'marsh' ? g.marsh : frozen ? g.frozen : p.terrain === 'urban' ? g.urban : g.normal;
  return divRound(mulFx(mulFx(raw * 100, ground), inBattle ? f.underFire : 10_000), 100);
}

/** Engineer battalions among the units. */
export function engineerBattalions(units: readonly Unit[]): number {
  return units.reduce((s, u) => s + (u.type === 'engineer' ? battalionsOf(u) : engineersOf(u)), 0);
}

/** Once a day at local midnight: digging, mines, obstacles and decay. */
export function stepFortifications(state: GameState, b: Balance = BALANCE): void {
  if (localHour(state, b) !== 0) return;
  const f = b.fortifications;
  const frozen = isFrozen(state, b);
  const day = Math.floor(state.tick / 24);
  const dugBy = new Map<string, Unit[]>();
  const occupied = new Set<string>();
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    if (state.provinces[u.province]!.owner !== u.side) continue;
    occupied.add(u.province);
    if (!u.dug || u.move) continue;
    let l = dugBy.get(u.province);
    if (!l) dugBy.set(u.province, (l = []));
    l.push(u);
  }
  for (const pid of Object.keys(state.provinces).sort()) {
    const p = state.provinces[pid]!;
    const max = f.maxLevel[p.terrain];
    const units = dugBy.get(pid);
    if (units) {
      const inBattle = !!state.battles[pid];
      p.fortifications.trenches = addPoints(p.fortifications.trenches, digPointsPerDay(units, p, frozen, inBattle, b), max, b);
      const eng = engineerBattalions(units);
      if (eng > 0) {
        const fire = inBattle ? f.underFire : 10_000;
        p.fortifications.mines = addPoints(p.fortifications.mines, mulFx(eng * f.engineerMinePoints, fire), 5, b);
        p.fortifications.obstacles = addPoints(p.fortifications.obstacles, mulFx(eng * f.engineerObstaclePoints, fire), 5, b);
      }
    } else if (!occupied.has(pid) && p.fortifications.trenches > 0 && day % 7 === 0) {
      const loss = f.decayPerWeek * (isMudSeason(state, b) ? 2 : 1);
      p.fortifications.trenches = Math.max(0, p.fortifications.trenches - loss);
    }
  }
}
