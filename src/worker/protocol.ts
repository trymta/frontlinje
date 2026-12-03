// Messages between the UI thread and the simulation worker.

import type { Command, ProvinceStatic, Side, Speed, UnitName, UnitTypeId } from '../sim/types';

export type ToWorker =
  | { type: 'init'; scenarioId: string; seed: number; playerSide: Side; provinces: ProvinceStatic[] }
  | { type: 'order'; command: Command }
  /** Route preview while the right mouse button is held (chapter 1). */
  | { type: 'routeQuery'; queryId: number; unitIds: string[]; target: string };

export interface ClockSnapshot {
  tick: number;
  /** ISO date-time in game time. */
  date: string;
  speed: Speed;
  paused: boolean;
}

/** Dynamic province fields as parallel arrays in the order of map.json provinces. */
export interface ControlSnapshot {
  /** 0 = UA, 1 = RU */
  owner: Uint8Array;
  controlPct: Uint8Array;
  greyZone: Uint8Array;
}

/** What the UI and the renderer need to know about a unit. Built from GameState by the worker. */
export interface UnitView {
  id: string;
  side: Side;
  name: UnitName;
  template: string;
  type: UnitTypeId;
  /** Symbol from the template or the type (chapter 49.6). */
  symbol: string;
  echelon: string;
  men: number;
  /** Men at full strength for the template. */
  menFull: number;
  manning: number;
  equipmentFill: number;
  org: number;
  sector: string;
  province: string;
  /** Province the unit is moving into, or null. */
  legTo: string | null;
  /** Progress on the current leg, 0–1000 (‰), as distance from `province` towards `legTo`. */
  legProgress: number;
  returning: boolean;
  /** Provinces still to enter after the current leg. */
  path: string[];
  target: string | null;
  /** Hours until the unit reaches its target. */
  etaHours: number;
}

export interface RouteView {
  unitId: string;
  /** From the unit's position: the province it stands in (or is heading into), then the route. */
  path: string[];
  etaHours: number;
}

export type FromWorker =
  | { type: 'ready'; scenarioId: string; clock: ClockSnapshot; control: ControlSnapshot; units: UnitView[] }
  | { type: 'clock'; clock: ClockSnapshot }
  | { type: 'control'; control: ControlSnapshot }
  | { type: 'units'; units: UnitView[] }
  | { type: 'route'; queryId: number; target: string; routes: RouteView[]; unreachable: string[] }
  | { type: 'error'; message: string };
