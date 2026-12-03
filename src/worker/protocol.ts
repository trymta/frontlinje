// Messages between the UI thread and the simulation worker.

import type { MapBridge } from '../sim/mapTypes';
import type { AttackType, Casualties, Command, ModifierView, ProvinceStatic, Side, Speed, UnitName, UnitTypeId, WeatherKind } from '../sim/types';

export type ToWorker =
  | { type: 'init'; scenarioId: string; seed: number; playerSide: Side; provinces: ProvinceStatic[]; bridges: MapBridge[] }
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
  /** Fortification levels in hundredths (0–500), rounded down from the simulation's finer scale. */
  trenches: Uint16Array;
  mines: Uint16Array;
  obstacles: Uint16Array;
}

/** What the UI and the renderer need to know about a unit. Built from GameState by the worker. */
export interface UnitView {
  id: string;
  /** What the player knows: own units and identified enemies are 'identified'. */
  intel: 'detected' | 'identified';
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
  /** 0–100. */
  fatigue: number;
  morale: number;
  dug: boolean;
  /** Hours before a dug-in unit is ready to move or attack. */
  readyIn: number;
  attackTarget: string | null;
  attackType: AttackType | null;
  /** Hours of preparation left for a prepared breakthrough. */
  prepareIn: number;
  plan: string | null;
  /** The unit fights in a battle this tick. */
  inBattle: boolean;
}

export interface BattleView {
  province: string;
  attacker: Side;
  /** Strength ratio in basis points (10 000 = 1.0). */
  ratio: number;
  controlPct: number;
  hours: number;
  attackers: string[];
  defenders: string[];
  widthAttacker: number;
  widthDefender: number;
  lossesAttacker: Casualties;
  lossesDefender: Casualties;
  modifiers: ModifierView[];
}

export interface BridgeView {
  id: string;
  kind: 'bridge' | 'dam';
  river: string;
  a: string;
  b: string;
  x: number;
  y: number;
  condition: number;
  /** Days of repair left, or null. */
  repairDays: number | null;
}

export interface PlanView {
  id: string;
  side: Side;
  unitIds: string[];
  front: string[];
  arrow: string[];
  executing: boolean;
}

/** An entry in the message feed. Unit ids are resolved to names by the worker where it can. */
export interface EventView {
  tick: number;
  key: string;
  params: Record<string, string | number>;
  /** The unit an event is about, if the player has seen it. */
  unit?: { side: Side; name: UnitName; template: string };
}

export interface WorldSnapshot {
  battles: BattleView[];
  bridges: BridgeView[];
  plans: PlanView[];
  /** Weather per oblast id. */
  weather: Record<string, WeatherKind>;
  night: boolean;
  casualties: Record<Side, Casualties>;
  prisoners: Record<Side, number>;
  /** The latest events, newest last. */
  events: EventView[];
}

export interface RouteView {
  unitId: string;
  /** From the unit's position: the province it stands in (or is heading into), then the route. */
  path: string[];
  etaHours: number;
}

export type FromWorker =
  | { type: 'ready'; scenarioId: string; clock: ClockSnapshot; control: ControlSnapshot; units: UnitView[]; world: WorldSnapshot }
  | { type: 'clock'; clock: ClockSnapshot }
  | { type: 'control'; control: ControlSnapshot }
  | { type: 'units'; units: UnitView[] }
  | { type: 'world'; world: WorldSnapshot }
  | { type: 'route'; queryId: number; target: string; routes: RouteView[]; unreachable: string[] }
  | { type: 'error'; message: string };
