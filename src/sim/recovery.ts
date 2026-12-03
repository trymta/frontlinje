// Organisation, fatigue and morale between the fights (Kjernemekanikker and Ild og tap in
// docs/design.md). Rates are per hour in balance.json (recovery).
//
//  - organisation comes back when a unit rests, slower while it moves
//  - fatigue rises in battle and at the front, and falls in the rear (rotation)
//  - morale drifts towards its base when the unit is rested, and sinks when it is worn out;
//    very low morale gives desertion over time
//  - wounded come back to their unit after treatment

import { BALANCE, type Balance } from './balance';
import { ONE, clamp } from './fixed';
import { randRound, otherSide } from './combat';
import type { Fought } from './combat';
import { distanceToSideKm10 } from './frontline';
import { unitIds } from './movement';
import type { GameState } from './types';

export function stepRecovery(state: GameState, fought: Fought, b: Balance = BALANCE): void {
  const r = b.recovery;
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    if (u.readyIn > 0) u.readyIn -= 1;
    const atFront = distanceToSideKm10(state, u.province, otherSide(u.side)) <= b.droneZone.km * 10;
    const inWidth = fought.fought.has(id);
    if (inWidth) u.fatigue = clamp(u.fatigue + r.fatigueBattle, 0, ONE);
    else u.fatigue = clamp(u.fatigue + (atFront ? r.fatigueFront : r.fatigueRear), 0, ONE);
    if (!fought.engaged.has(id)) u.org = clamp(u.org + (u.move ? r.orgMoving : r.orgIdle), 0, ONE);
    if (u.fatigue >= r.moraleTiredBelow) u.morale = clamp(u.morale - r.moraleTiredLoss, 0, ONE);
    else if (!inWidth) {
      if (u.morale < r.moraleBase) u.morale = Math.min(r.moraleBase, u.morale + r.moraleDrift);
      else if (u.morale > r.moraleBase) u.morale = Math.max(r.moraleBase, u.morale - r.moraleDrift);
    }
    if (u.morale < r.desertionBelowMorale) {
      const men = randRound(state, u.men * r.desertionPerDayPct, 100 * 24);
      u.men -= men;
      state.casualties[u.side].missing += men;
    }
    while (u.recovering.length && u.recovering[0]!.at <= state.tick) u.men += u.recovering.shift()!.men;
  }
}
