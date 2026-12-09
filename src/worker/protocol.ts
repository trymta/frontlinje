// Messages between the UI thread and the simulation worker.

import type { MapBridge } from '../sim/mapTypes';
import type { ProvinceAnchors } from '../sim/mapTypes';
import type { ArtilleryMission, AttackType, BattleOutcome, BattlePhase, BattleSample, Casualties, Command, CombatEventType, ModifierView, Posture, ProvinceStatic, Side, Speed, Stance, SupportFire, UnitName, UnitTypeId, WeatherKind } from '../sim/types';

export type ToWorker =
  | { type: 'init'; scenarioId: string; seed: number; playerSide: Side; provinces: (ProvinceStatic & { anchors?: ProvinceAnchors })[]; bridges: MapBridge[]; debug?: boolean }
  /**
   * Test hook for screenshots and performance checks, honoured only when the game was started
   * with ?debug in the address: set up a situation without playing up to it.
   */
  | { type: 'debug'; action: DebugAction }
  | { type: 'order'; command: Command }
  /** Route preview while the right mouse button is held (chapter 1). */
  | { type: 'routeQuery'; queryId: number; unitIds: string[]; target: string };

export type DebugAction =
  | { kind: 'fortify'; province: string; trenches: number; mines: number; obstacles: number }
  | { kind: 'owner'; province: string; side: Side }
  | { kind: 'spawn'; id: string; side: Side; template: string; province: string; dug?: boolean }
  | { kind: 'wear'; province: string; wear: number };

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
  /** Wear 0–100. */
  wear: Uint8Array;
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
  /** Person id (generals.json) of the formation's commander, or of its sector's commander. */
  commander: string | null;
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
  posture: Posture;
  stance: Stance;
  /** Battalions in the formation (1 for a formation that is only detected). */
  battalions: number;
  mission: ArtilleryMission;
  /** Anchor id per battalion in `province` (empty on the march). */
  slots: string[];
  /** Battalions the player placed by hand. */
  manual: boolean[];
}

export interface BattleLogView {
  tick: number;
  subTick: number;
  type: CombatEventType;
  side: Side;
  unit?: { side: Side; name: UnitName; template: string };
  equipment?: string;
  magnitude: number;
}

export interface BattleView {
  id: number;
  province: string;
  attacker: Side;
  attackType: AttackType;
  phase: BattlePhase;
  /** Hours in the current phase. */
  phaseHours: number;
  timeline: { phase: BattlePhase; tick: number }[];
  lines: number;
  linesTaken: number;
  detected: boolean;
  outcome: BattleOutcome | null;
  /** Tick the battle ended, for ended battles. */
  endTick: number | null;
  history: BattleSample[];
  log: BattleLogView[];
  supportFire: SupportFire[];
  sorties: Record<Side, number>;
  droneHits: Record<Side, number>;
  reserves: { attacker: string[]; defender: string[] };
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
  /** The last battles that ended, newest last. */
  endedBattles: BattleView[];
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
  /** Combat events since the last message, packed (see packEvents in sim/combatEvents.ts). */
  | { type: 'combat'; tick: number; ints: Int32Array; strings: string[] }
  | { type: 'route'; queryId: number; target: string; routes: RouteView[]; unreachable: string[] }
  | { type: 'error'; message: string };
