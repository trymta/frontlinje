// One simulation step = one hour of game time.

import { stepBridges } from './bridges';
import { stepCombat, stepConcentration, stepDroneZone } from './combat';
import { stepWeather } from './environment';
import { stepFortifications } from './fortifications';
import { stepMovement } from './movement';
import { applyCommand, takeDueOrders } from './orders';
import { stepPlans } from './plans';
import { stepPlacement } from './placement';
import { stepRecovery } from './recovery';
import { stepArtilleryMissions } from './support';
import type { GameState } from './types';

/** Apply orders that are due, then advance the clock by one tick. */
export function step(state: GameState): void {
  state.combatEvents = [];
  for (const order of takeDueOrders(state)) applyCommand(state, order);
  // Systems run in a fixed order. Later phases add supply, production, etc.
  stepWeather(state);
  stepBridges(state);
  stepPlans(state);
  stepMovement(state);
  stepDroneZone(state);
  const fought = stepCombat(state);
  stepArtilleryMissions(state);
  stepConcentration(state);
  stepFortifications(state);
  stepRecovery(state, fought);
  stepContestedDecay(state);
  stepPlacement(state);
  state.tick += 1;
}

/**
 * A contested province (not a grey zone at the start) that nobody attacks slowly goes back to
 * its owner while the owner has units there.
 */
function stepContestedDecay(state: GameState): void {
  if (state.tick % 6 !== 0) return;
  const held = new Set<string>();
  for (const u of Object.values(state.units)) if (state.provinces[u.province]!.owner === u.side) held.add(u.province);
  for (const id of [...held].sort()) {
    const p = state.provinces[id]!;
    if (p.controlPct > 0 && !p.greyZone && !state.battles[id]) p.controlPct = Math.max(0, p.controlPct - 1);
  }
}

/** Apply due orders without advancing time (used while paused, so speed changes show at once). */
export function applyPendingOrders(state: GameState): void {
  for (const order of takeDueOrders(state)) applyCommand(state, order);
}

export function runTicks(state: GameState, n: number): void {
  for (let i = 0; i < n; i++) step(state);
}
