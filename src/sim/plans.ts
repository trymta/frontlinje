// Battle plans as in HoI4 (Frontlinjer og kampplaner in docs/design.md): the player draws a
// front line of own provinces and gives it formations, which spread out along it and dig in.
// An offensive arrow is a chain of enemy provinces; on Utfør the formations attack the first
// one the side does not hold yet, and go on to the next when it falls. The player can always
// take over single units: a manual order takes the unit out of its plan.

import { BALANCE, type Balance } from './balance';
import { attackRequirementMet, orderAttack } from './combat';
import { orderMove } from './movement';
import type { AttackType, GameState, Unit } from './types';

export function detachFromPlan(state: GameState, u: Unit): void {
  if (!u.plan) return;
  const plan = state.plans[u.plan];
  if (plan) plan.unitIds = plan.unitIds.filter((id) => id !== u.id);
  u.plan = null;
}

function planUnits(state: GameState, planId: string): Unit[] {
  const plan = state.plans[planId]!;
  return plan.unitIds.map((id) => state.units[id]).filter((u): u is Unit => !!u && u.plan === planId && u.side === plan.side);
}

/** Attack type for an offensive: mechanized if the group has armour, else infiltration. */
export function planAttackType(units: readonly Unit[]): AttackType {
  return attackRequirementMet(units, 'mechanized') ? 'mechanized' : 'infiltration';
}

export function stepPlans(state: GameState, b: Balance = BALANCE): void {
  for (const id of Object.keys(state.plans).sort()) {
    const plan = state.plans[id]!;
    const units = planUnits(state, id);
    if (!units.length) continue;
    if (plan.executing) {
      const objective = plan.arrow.find((pid) => state.provinces[pid] && state.provinces[pid]!.owner !== plan.side);
      if (!objective) {
        plan.executing = false;
        state.eventLog.push({ tick: state.tick, key: 'event.planDone', params: { plan: id } });
        continue;
      }
      const type = planAttackType(units);
      for (const u of units) {
        if (u.attack?.target === objective) continue;
        if (u.move && !u.attack) continue; // still on its way after a capture
        orderAttack(state, u, objective, type, b);
      }
      continue;
    }
    const front = plan.front.filter((pid) => state.provinces[pid]?.owner === plan.side);
    if (!front.length) continue;
    units.forEach((u, k) => {
      const target = front[Math.floor((k * front.length) / units.length)]!;
      if (u.attack) return;
      if (u.province !== target) {
        if (!u.move || u.move.target !== target) orderMove(state, u, target);
      } else if (!u.move && !u.dug && u.readyIn === 0) u.dug = true;
    });
  }
}
