// The order queue. The player (via the UI) and the AI both send orders here; only the
// simulation applies them, at the start of the tick they are scheduled for.

import { orderMove, stopMove } from './movement';
import type { Command, GameState, Order, Side } from './types';

/** Queue a command. It takes effect at the start of the next tick unless `atTick` is later. */
export function enqueueOrder(state: GameState, issuer: Side, command: Command, atTick?: number): Order {
  const order: Order = {
    tick: Math.max(atTick ?? state.tick, state.tick),
    issuer,
    seq: state.nextOrderSeq++,
    command,
  };
  // Keep the queue sorted by (tick, seq); seq is monotonic so append + stable sort is enough.
  state.orderQueue.push(order);
  state.orderQueue.sort((a, b) => a.tick - b.tick || a.seq - b.seq);
  return order;
}

/** Remove and return all orders due at or before the current tick, in order. */
export function takeDueOrders(state: GameState): Order[] {
  let n = 0;
  while (n < state.orderQueue.length && state.orderQueue[n]!.tick <= state.tick) n++;
  return state.orderQueue.splice(0, n);
}

export function applyCommand(state: GameState, order: Order): void {
  const c = order.command;
  switch (c.type) {
    case 'setSpeed':
      state.speed = c.speed;
      break;
    case 'setPaused':
      state.paused = c.paused;
      break;
    case 'move':
      // Sorted so a group order gives the same result whatever order the units were picked in.
      for (const id of [...new Set(c.unitIds)].sort()) {
        const u = state.units[id];
        if (u && u.side === order.issuer) orderMove(state, u, c.target);
      }
      break;
    case 'stop':
      for (const id of [...new Set(c.unitIds)].sort()) {
        const u = state.units[id];
        if (u && u.side === order.issuer) stopMove(u);
      }
      break;
    default: {
      const never: never = c;
      throw new Error(`unknown command ${JSON.stringify(never)}`);
    }
  }
}
