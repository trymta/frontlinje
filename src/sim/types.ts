// Core game types. GameState must stay serialisable: plain objects and arrays only,
// no classes, no Maps, no functions. Names follow the Ordliste in docs/design.md.

export type Side = 'UA' | 'RU';
export const SIDES: readonly Side[] = ['UA', 'RU'];

export type Terrain = 'plains' | 'forest' | 'marsh' | 'urban' | 'mountain';
export const TERRAINS: readonly Terrain[] = ['plains', 'forest', 'marsh', 'urban', 'mountain'];

/** Country a province belongs to on the map (not who holds it). */
export type Country = 'UA' | 'RU' | 'BY';

/** Map granularity: hromada in Ukraine, raion in the Russian border oblasts, oblast elsewhere. */
export type ProvinceLevel = 'hromada' | 'raion' | 'oblast';

export interface Neighbor {
  id: string;
  /** River name if the shared border follows one of the rivers that matter (docs/design.md). */
  river?: string;
}

export interface Fortifications {
  trenches: number;
  mines: number;
  obstacles: number;
}

export type ProvinceSpecial = 'nuclear_plant' | 'bridge' | 'capital' | 'port';

/** Province fields that never change during a game. Stored in map.json. */
export interface ProvinceStatic {
  /** OCHA P-code in Ukraine (e.g. 'UA1408005'), ru_/by_ prefixed ids elsewhere. */
  id: string;
  name: string;
  oblast: string;
  raion: string;
  country: Country;
  level: ProvinceLevel;
  terrain: Terrain;
  areaKm2: number;
  population: number;
  neighbors: Neighbor[];
  victoryPoints: number;
  hasRail: boolean;
  /** 0–100 (percent). Fixed-point friendly instead of the 0–1 float in the draft type. */
  roadQuality: number;
  factoryIds: string[];
  special?: ProvinceSpecial;
}

/** Province fields that change during a game. */
export interface ProvinceDynamic {
  /** The side that holds the province ("eier" in the Ordliste). */
  owner: Side;
  /** How much of a contested province the attacker holds, 0–100 ("kontrollprosent"). 0 = uncontested. */
  controlPct: number;
  /** Grey zone along the front line at scenario start (docs/data.md, Kontroll og frontlinje ved start). */
  greyZone: boolean;
  fortifications: Fortifications;
}

export type Province = ProvinceStatic & ProvinceDynamic;

export type Speed = 0 | 1 | 2 | 3 | 4 | 5;

/** Seeded RNG state (see rng.ts). Four 32-bit unsigned integers. */
export type RngState = [number, number, number, number];

export interface Order {
  /** Tick at which the order takes effect. */
  tick: number;
  /** Who issued it. AI and player use the same queue. */
  issuer: Side;
  /** Sequence number within the tick, assigned by the queue for a stable order. */
  seq: number;
  command: Command;
}

export type Command =
  | { type: 'setSpeed'; speed: Speed }
  | { type: 'setPaused'; paused: boolean };

export interface EventEntry {
  tick: number;
  key: string;
  params?: Record<string, string | number>;
}

export interface GameState {
  saveVersion: number;
  scenarioId: string;
  /** Scenario start, ISO date-time in game time (UTC), e.g. '2022-02-24T04:00'. */
  startDate: string;
  /** Hours since startDate. 1 tick = 1 hour. */
  tick: number;
  speed: Speed;
  paused: boolean;
  seed: number;
  rng: RngState;
  playerSide: Side;
  provinces: Record<string, Province>;
  /** Orders waiting to be applied, sorted by (tick, seq). */
  orderQueue: Order[];
  nextOrderSeq: number;
  eventLog: EventEntry[];
}
