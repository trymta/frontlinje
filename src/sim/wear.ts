// Wear (slitasje) per province, 0–100 stored in hundredths (docs/kamp.md, section 7). It rises
// with artillery and fighting and does not fall again in this phase (rebuilding comes with
// chapter 43).
//
//   0–20    a few craters                   no effect
//   20–50   crater fields, thinner forest   forest belts give half their defence bonus
//   50–80   stumps and ruins                no concealment from drones in forest
//   80–100  ploughed-up ground              speed −20 % for everyone

import { BALANCE, type Balance } from './balance';
import { ONE, divRound } from './fixed';
import type { Province, Terrain } from './types';

export const WEAR_MAX = 10_000;

export function addWear(p: Pick<Province, 'wear'>, amount: number): void {
  if (amount > 0) p.wear = Math.min(WEAR_MAX, p.wear + amount);
}

/** Terrain defence factor after wear: forest belts give half their bonus from 20 wear. */
export function wornTerrainDefense(terrain: Terrain, wear: number, b: Balance = BALANCE): number {
  const base = b.combat.terrainDefense[terrain];
  if (terrain === 'forest' && wear >= b.wear.forestHalfAt && base > ONE) return ONE + divRound(base - ONE, 2);
  return base;
}

/** Whether a forest still hides units from drones (not from 50 wear). */
export function forestHidesFromDrones(terrain: Terrain, wear: number, b: Balance = BALANCE): boolean {
  return terrain === 'forest' && wear < b.wear.noForestCoverAt;
}

/**
 * Concealment factor against drones and artillery spotting for a province (lower = better
 * hidden). Forest in leaf hides best; a forest worn to stumps hides like open ground.
 */
export function droneConcealment(terrain: Terrain, wear: number, foliage: boolean, b: Balance = BALANCE): number {
  const k = b.droneZone.concentration;
  if (terrain === 'forest' && !forestHidesFromDrones(terrain, wear, b)) return k.concealment.plains;
  if (terrain === 'forest' && foliage) return k.foliageForest;
  return k.concealment[terrain];
}

/** Movement factor from wear: −20 % from 80. */
export function wearSpeedFactor(wear: number, b: Balance = BALANCE): number {
  return wear >= b.wear.slowAt ? b.wear.slowSpeed : ONE;
}
