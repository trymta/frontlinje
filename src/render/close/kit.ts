// What a battalion has on levels 4 and 5 (docs/kamp.md, section 14): soldiers from its men and
// vehicles from its equipment. Pure, no Three.js.
//
// Until phase 4 gives every battalion its real equipment, the vehicles come from a notional kit
// per unit type in display.json, times the unit's equipment fill. A battalion whose type has no
// tanks never shows a tank, and one that has lost its vehicles shows fewer.

import display from '../../data/display.json';
import type { UnitView } from '../../worker/protocol';

export const VEHICLE_CLASSES = ['mbt', 'ifv', 'apc', 'spg', 'mlrs', 'truck', 'light', 'engineer'] as const;
export type VehicleClass = (typeof VEHICLE_CLASSES)[number];

type Kit = Partial<Record<VehicleClass, number>>;
const KITS = display.kit as unknown as Record<string, Kit>;

/** The kit of one full-strength battalion of the unit (rocket artillery by its symbol). */
export function kitOf(u: Pick<UnitView, 'type' | 'symbol'>): Kit {
  if (u.type === 'artillery' && u.symbol === 'rocket') return KITS['rocket'] ?? {};
  return KITS[u.type] ?? {};
}

/**
 * Vehicles of one battalion by class: the kit times the equipment fill (percent, as in UnitView), rounded.
 * The order is fixed so the same vehicle keeps its place.
 */
export function battalionVehicles(u: Pick<UnitView, 'type' | 'symbol' | 'equipmentFill'>): { cls: VehicleClass; n: number }[] {
  const kit = kitOf(u);
  const fill = Math.max(0, Math.min(100, u.equipmentFill)) / 100;
  const out: { cls: VehicleClass; n: number }[] = [];
  for (const cls of VEHICLE_CLASSES) {
    const full = kit[cls] ?? 0;
    if (full > 0) out.push({ cls, n: Math.round(full * fill) });
  }
  return out;
}

/** Men in one battalion of the unit now. */
export function battalionMen(u: Pick<UnitView, 'men' | 'battalions'>): number {
  return Math.max(0, u.men) / Math.max(1, u.battalions);
}

/** Classes that fight in the front line (the rest stay back). */
export function isCombatVehicle(cls: VehicleClass): boolean {
  return cls === 'mbt' || cls === 'ifv' || cls === 'apc';
}
