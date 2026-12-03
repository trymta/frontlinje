// One simulation step = one hour of game time.

import { stepMovement } from './movement';
import { applyCommand, takeDueOrders } from './orders';
import type { GameState } from './types';

/** Apply orders that are due, then advance the clock by one tick. */
export function step(state: GameState): void {
  for (const order of takeDueOrders(state)) applyCommand(state, order);
  // Systems run in a fixed order. Later phases add combat, supply, etc.
  stepMovement(state);
  state.tick += 1;
}

/** Apply due orders without advancing time (used while paused, so speed changes show at once). */
export function applyPendingOrders(state: GameState): void {
  for (const order of takeDueOrders(state)) applyCommand(state, order);
}

export function runTicks(state: GameState, n: number): void {
  for (let i = 0; i < n; i++) step(state);
}
