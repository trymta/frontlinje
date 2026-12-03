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

/** OpenStreetMap highway classes that count as main roads. */
export type RoadClass = 'motorway' | 'trunk' | 'primary' | 'secondary';

export interface Neighbor {
  id: string;
  /** River name if the shared border follows one of the rivers that matter (docs/design.md). */
  river?: string;
  /** Best main road across the shared border (on a bridge or dam if the border is a river). */
  road?: RoadClass;
  /** Name of the bridge or dam where a road crosses a river border. No river delay there. */
  bridge?: string;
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
  /**
   * 0–100: density of main roads in the province (100 = dense). Used for moves that do not
   * follow a main road and for the share of the move that the mud season slows.
   */
  roadQuality: number;
  factoryIds: string[];
  special?: ProvinceSpecial;
  /** A point inside the province in map units (coordUnitsPerKm per km). Integers. */
  center: [number, number];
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
  | { type: 'setPaused'; paused: boolean }
  /** Move the units to a province along the fastest route. Units of another side are ignored. */
  | { type: 'move'; unitIds: string[]; target: string }
  /** Cancel the units' move orders (Avbryt ordre). */
  | { type: 'stop'; unitIds: string[] };

/** Unit types from src/data/unit-types.json (docs/design.md, Fase 2). */
export type UnitTypeId = 'mech' | 'tank' | 'infantry' | 'air_assault' | 'marines' | 'artillery' | 'territorial' | 'special';
export const UNIT_TYPES: readonly UnitTypeId[] = ['mech', 'tank', 'infantry', 'air_assault', 'marines', 'artillery', 'territorial', 'special'];

/** A name from unit-names.json: list key and number, plus the group number for battalion groups. */
export interface UnitName {
  list: string;
  n: number;
  sub?: number;
}

/**
 * A move in progress. Times are in hundredths of an hour, so one tick adds 100.
 * The unit stays in `Unit.province` until it has covered the whole leg into `legTo`.
 */
export interface Movement {
  /** Final destination of the order. */
  target: string;
  /** Province the current leg leads into, or null between legs. */
  legTo: string | null;
  /** Length of the current leg in hundredths of an hour. */
  legTotal: number;
  /** Time spent on the current leg in hundredths of an hour. */
  legElapsed: number;
  /** True when the unit turns back to `province` after a new order (time on the leg runs backwards). */
  returning: boolean;
  /** Provinces to enter after the current leg, in order. */
  path: string[];
}

export interface Unit {
  /** Side, number and type, e.g. 'ua_92_mech' (Navneregler). */
  id: string;
  side: Side;
  name: UnitName;
  /** Template code, e.g. 'MEK22' (replaced by unit-templates.json in phase 4). */
  template: string;
  type: UnitTypeId;
  /** Province the unit is in. */
  province: string;
  /** Front sector in the order of battle; commanders lead sectors. */
  sector: string;
  /** Men in the formation. */
  men: number;
  /** Manning and equipment fill, 0–100 %. */
  manning: number;
  equipmentFill: number;
  /** Organisation 0–100. */
  org: number;
  /** Experience level 0–5. */
  experience: number;
  commander: string | null;
  move: Movement | null;
}

export interface Commander {
  hq: string;
  side: Side;
  /** Person id from generals.json, or null for a commander the generator makes later. */
  person: string | null;
  role: 'staff' | 'field';
  sectors: string[];
}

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
  /** Formations on the map, keyed by id. Iterated in sorted id order for determinism. */
  units: Record<string, Unit>;
  commanders: Commander[];
}
