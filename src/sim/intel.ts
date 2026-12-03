// Fog of war (Tåke av krig, Etterretning i tre nivåer in docs/design.md).
//
//   identified: type and size known. The unit is next to one of the viewer's units (or fighting
//               it), unless it hides in forest or a city at night or in bad weather
//   detected:   something is there. Within the viewer's drone range of its own territory
//               (15 km, half in bad weather); Ukraine also sees concentrations of 6 or more
//               battalions within 60 km through Western satellite intelligence
//   unknown:    not shown
//
// Intel is worked out from the state when it is needed; it is not stored.

import { BALANCE, type Balance } from './balance';
import { battalionsOf } from './combat';
import { isBadWeather, isNight, weatherAt } from './environment';
import { distanceToSideKm10 } from './frontline';
import { unitIds } from './movement';
import type { GameState, Side, Unit } from './types';

export type IntelLevel = 'unknown' | 'detected' | 'identified';

/** What `viewer` knows about the units of the other side, by unit id. Own units are identified. */
export function intelMap(state: GameState, viewer: Side, b: Balance = BALANCE): Map<string, IntelLevel> {
  const out = new Map<string, IntelLevel>();
  const ownAt = new Set<string>();
  const enemyBn = new Map<string, number>();
  const ids = unitIds(state);
  for (const id of ids) {
    const u = state.units[id]!;
    if (u.side === viewer) {
      ownAt.add(u.province);
      if (u.move?.legTo) ownAt.add(u.move.legTo);
    } else enemyBn.set(u.province, (enemyBn.get(u.province) ?? 0) + battalionsOf(u));
  }
  const night = isNight(state, b);
  const level = new Map<string, IntelLevel>();
  const levelAt = (pid: string): IntelLevel => {
    const cached = level.get(pid);
    if (cached) return cached;
    const p = state.provinces[pid]!;
    const bad = isBadWeather(weatherAt(state, pid));
    let lv: IntelLevel = 'unknown';
    const nextToOwn = ownAt.has(pid) || p.neighbors.some((n) => ownAt.has(n.id));
    const fighting = Object.values(state.battles).some((bt) => bt.province === pid);
    if (nextToOwn || fighting) {
      const hidden = (p.terrain === 'forest' || p.terrain === 'urban') && (night || bad) && !fighting;
      lv = hidden ? 'detected' : 'identified';
    } else {
      const d = distanceToSideKm10(state, pid, viewer);
      const range = b.intel.droneRangeKm * 10 * (bad ? b.intel.badWeatherRangePct : 100) / 100;
      if (d <= range) lv = 'detected';
      else if (viewer === 'UA' && (enemyBn.get(pid) ?? 0) >= b.intel.satelliteMinBattalions && d <= b.intel.satelliteRangeKm * 10) lv = 'detected';
    }
    level.set(pid, lv);
    return lv;
  };
  for (const id of ids) {
    const u = state.units[id]!;
    out.set(id, u.side === viewer ? 'identified' : levelAt(u.province));
  }
  return out;
}

export function intelLevel(state: GameState, viewer: Side, u: Unit, b: Balance = BALANCE): IntelLevel {
  return intelMap(state, viewer, b).get(u.id) ?? 'unknown';
}
