// The order queue. The player (via the UI) and the AI both send orders here; only the
// simulation applies them, at the start of the tick they are scheduled for.

import { canDemolish, damageBridge } from './bridges';
import { attackRequirementMet, orderAttack } from './combat';
import { orderMove, stopMove } from './movement';
import { detachFromPlan } from './plans';
import { moveBattalion } from './placement';
import { ARTILLERY_MISSIONS, STANCES, type Command, type GameState, type Order, type Side, type Unit } from './types';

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

/** The issuer's own units among the ids, sorted so a group order does not depend on the pick order. */
function ownUnits(state: GameState, ids: readonly string[], issuer: Side): Unit[] {
  return [...new Set(ids)]
    .sort()
    .map((id) => state.units[id])
    .filter((u): u is Unit => !!u && u.side === issuer);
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
      for (const u of ownUnits(state, c.unitIds, order.issuer)) {
        detachFromPlan(state, u);
        u.attack = null;
        orderMove(state, u, c.target);
      }
      break;
    case 'stop':
      for (const u of ownUnits(state, c.unitIds, order.issuer)) {
        detachFromPlan(state, u);
        u.attack = null;
        stopMove(u);
      }
      break;
    case 'attack': {
      const units = ownUnits(state, c.unitIds, order.issuer);
      if (!units.length) break;
      if (!attackRequirementMet(units, c.attackType)) {
        state.eventLog.push({ tick: state.tick, key: 'event.attackRequirement', params: { type: c.attackType } });
        break;
      }
      for (const u of units) {
        detachFromPlan(state, u);
        orderAttack(state, u, c.target, c.attackType);
      }
      break;
    }
    case 'dig':
      for (const u of ownUnits(state, c.unitIds, order.issuer)) {
        detachFromPlan(state, u);
        u.attack = null;
        if (u.move) stopMove(u);
        if (!u.move) u.dug = true;
      }
      break;
    case 'demolishBridge':
      if (canDemolish(state, order.issuer, c.bridgeId)) damageBridge(state, c.bridgeId, 100);
      break;
    case 'setPlan': {
      const old = state.plans[c.planId];
      if (old && old.side !== order.issuer) break;
      if (old) for (const id of old.unitIds) if (state.units[id]?.plan === c.planId) state.units[id]!.plan = null;
      const units = ownUnits(state, c.unitIds, order.issuer);
      for (const u of units) {
        detachFromPlan(state, u);
        u.plan = c.planId;
        u.attack = null;
      }
      state.plans[c.planId] = {
        id: c.planId,
        side: order.issuer,
        unitIds: units.map((u) => u.id),
        front: c.front.filter((id) => state.provinces[id]),
        arrow: c.arrow.filter((id) => state.provinces[id]),
        executing: false,
      };
      break;
    }
    case 'executePlan': {
      const plan = state.plans[c.planId];
      if (plan && plan.side === order.issuer && plan.arrow.length) plan.executing = true;
      break;
    }
    case 'deletePlan': {
      const plan = state.plans[c.planId];
      if (!plan || plan.side !== order.issuer) break;
      for (const id of plan.unitIds) if (state.units[id]?.plan === c.planId) state.units[id]!.plan = null;
      delete state.plans[c.planId];
      break;
    }
    case 'setMission':
      for (const u of ownUnits(state, c.unitIds, order.issuer)) if (u.type === 'artillery' && ARTILLERY_MISSIONS.includes(c.mission)) u.mission = c.mission;
      break;
    case 'setStance':
      for (const u of ownUnits(state, c.unitIds, order.issuer)) if (STANCES.includes(c.stance)) u.stance = c.stance;
      break;
    case 'moveBattalion': {
      const u = state.units[c.unitId];
      if (u && u.side === order.issuer) moveBattalion(state, u, c.battalion, c.anchor);
      break;
    }
    default: {
      const never: never = c;
      throw new Error(`unknown command ${JSON.stringify(never)}`);
    }
  }
}
