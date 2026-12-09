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
  /**
   * Bridges and dams (ids in GameState.bridges) where a main road crosses a river border.
   * The river delay is waived while one of them is usable (see movement.ts, edgeFor).
   */
  bridges?: string[];
}

/** One fortification level in the stored value (see Fortifications). */
export const FORT_LEVEL = 10_000;

/**
 * Trenches, minefields and anti-tank obstacles of a province (Festningsverk), each level 0–5
 * stored in ten-thousandths (0–50 000), so 23 000 is level 2.3. The fine scale keeps the daily
 * dig points exact even at level 5, where one level costs 300 points. They belong to the
 * province, not to the units (chapter 4 in docs/spilldesign.md).
 */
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
  /**
   * Set on provinces split at the Dnipro (Kyiv, Dnipro, Zaporizhzhia, ...): which bank this
   * part is on. Right bank is west, left bank east.
   */
  bank?: 'left' | 'right';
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
  /**
   * Wear (slitasje) 0–100 in hundredths (0–10 000): craters, broken forest belts and ruins from
   * artillery and fighting (docs/kamp.md, section 7). It only rises.
   */
  wear: number;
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
  /** Cancel the units' move and attack orders (Avbryt ordre). */
  | { type: 'stop'; unitIds: string[] }
  /**
   * Attack an enemy province (A). Units next to it attack from where they stand; the others
   * first move to the best province next to it.
   */
  | { type: 'attack'; unitIds: string[]; target: string; attackType: AttackType }
  /** Dig in where the units stand (Grav ned, T). */
  | { type: 'dig'; unitIds: string[] }
  /** Blow a bridge next to a province the side holds (condition to 0). */
  | { type: 'demolishBridge'; bridgeId: string }
  /** Create or replace a battle plan: a front line of own provinces and the formations on it. */
  | { type: 'setPlan'; planId: string; unitIds: string[]; front: string[]; arrow: string[] }
  /** Carry out the offensive arrow of a plan (Utfør). */
  | { type: 'executePlan'; planId: string }
  | { type: 'deletePlan'; planId: string }
  /** Artillery mission for artillery formations (Støtte, Motbatteri, Interdiksjon). */
  | { type: 'setMission'; unitIds: string[]; mission: ArtilleryMission }
  /** How the formation stands when it is not attacking: in line, in depth, or held back. */
  | { type: 'setStance'; unitIds: string[]; stance: Stance }
  /** Put one battalion of a formation on another anchor point in the province it stands in. */
  | { type: 'moveBattalion'; unitId: string; battalion: number; anchor: string };

/** Artillery missions (docs/kamp.md, section 5). */
export type ArtilleryMission = 'support' | 'counterbattery' | 'interdiction';
export const ARTILLERY_MISSIONS: readonly ArtilleryMission[] = ['support', 'counterbattery', 'interdiction'];

/** Defensive stance the player picks: Forsvar i linje, Dybdeforsvar or Reserve. */
export type Stance = 'line' | 'depth' | 'reserve';
export const STANCES: readonly Stance[] = ['line', 'depth', 'reserve'];

/** How a formation's battalions stand in the province (Oppstilling, docs/kamp.md section 2). */
export type Posture = 'defend_line' | 'depth' | 'attack' | 'reserve' | 'march' | 'rest';

/** Where one battalion stands: an anchor id (see anchors.ts), and whether the player put it there. */
export interface BattalionSlot {
  anchor: string;
  manual: boolean;
}

/** The three attack types in Moderne krigføring (docs/design.md) and chapter 8. */
export type AttackType = 'mechanized' | 'infiltration' | 'prepared';
export const ATTACK_TYPES: readonly AttackType[] = ['mechanized', 'infiltration', 'prepared'];

/** Unit types from src/data/unit-types.json (docs/design.md, Fase 2). */
export type UnitTypeId = 'mech' | 'tank' | 'infantry' | 'air_assault' | 'marines' | 'artillery' | 'territorial' | 'special' | 'engineer';
export const UNIT_TYPES: readonly UnitTypeId[] = ['mech', 'tank', 'infantry', 'air_assault', 'marines', 'artillery', 'territorial', 'special', 'engineer'];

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
  /** Men in the formation. Manning is men / the template's men. */
  men: number;
  /** Equipment fill in hundredths of a percent (0–10 000 = 0–100 %). */
  equipmentFill: number;
  /** Organisation in hundredths (0–10 000 = 0–100). */
  org: number;
  /** Experience level 0–5. */
  experience: number;
  /** Fatigue (Utmattelse) in hundredths (0–10 000 = 0–100). Rises at the front, falls in the rear. */
  fatigue: number;
  /** Morale in hundredths (0–10 000 = 0–100). */
  morale: number;
  commander: string | null;
  move: Movement | null;
  /** Attack order, or null. */
  attack: AttackOrder | null;
  /** Dug in (Grav ned): builds the province's fortifications and needs 12 hours to get going. */
  dug: boolean;
  /** Hours before a dug-in unit can start a new move or attack. */
  readyIn: number;
  /** Tick until which a breakthrough gives +30 % speed and +10 % attack (exploitation, chapter 8). */
  exploitUntil: number;
  /** Wounded who come back to the unit, by tick. */
  recovering: { at: number; men: number }[];
  /** Battle plan the unit is assigned to, or null. */
  plan: string | null;
  /** Artillery mission (only used by artillery formations). */
  mission: ArtilleryMission;
  /** Last tick the formation's artillery fired (counter-battery hunts recent shooters). */
  firedAt: number;
  stance: Stance;
  posture: Posture;
  /** One slot per battalion, in the province `slotsProvince`. Empty on the march. */
  slots: BattalionSlot[];
  slotsProvince: string;
}

export interface AttackOrder {
  target: string;
  type: AttackType;
  /** Hours of preparation left (forberedt gjennombrudd needs 7 days). */
  prepareIn: number;
}

/** Losses of men (Ordliste: drepte, sårede, savnede eller fanget). */
export interface Casualties {
  killed: number;
  wounded: number;
  missing: number;
}

/** A modifier shown in the battle panel: translation key and value in basis points (±10 000 = ±100 %). */
export interface ModifierView {
  key: string;
  side: 'attacker' | 'defender';
  value: number;
}

/** Phases of a battle (docs/kamp.md, section 4): Oppmarsj, Forberedende ild, Framrykking, Kamp om stillingene, Avgjørelse. */
export type BattlePhase = 'buildup' | 'preparation' | 'approach' | 'assault' | 'decision';
export const BATTLE_PHASES: readonly BattlePhase[] = ['buildup', 'preparation', 'approach', 'assault', 'decision'];

/** How a battle ended, set in the decision phase. */
export type BattleOutcome = 'taken' | 'attackFailed' | 'approachFailed' | 'abandoned';

/** One hour of a battle for the graph in the battle panel. */
export interface BattleSample {
  tick: number;
  /** Strength ratio, basis points. */
  ratio: number;
  /** Average organisation of the formations in the width, hundredths. */
  orgAttacker: number;
  orgDefender: number;
  /** The province's control percentage (0–100) at the sample, for the battle meter's trend. */
  control: number;
}

/** One line of the battle's event log: a combat event worth showing in the panel. */
export interface BattleLogEntry {
  tick: number;
  subTick: number;
  type: CombatEventType;
  side: Side;
  /** Unit that did it, or that it happened to. */
  unit: string | null;
  equipment?: string;
  magnitude: number;
}

/** Artillery, drones or aircraft from outside the battle that fired into it this tick. */
export interface SupportFire {
  side: Side;
  unit: string | null;
  kind: 'artillery' | 'drones' | 'aircraft';
  /** Attack added, ×100. */
  value: number;
}

/** The fight for one province (Slag). Exists while someone attacks it. */
export interface Battle {
  /** Running number, also the seed for its graphics. */
  id: number;
  province: string;
  attacker: Side;
  attackType: AttackType;
  startTick: number;
  phase: BattlePhase;
  phaseStartTick: number;
  /** When each phase began, in order. Skipped phases are left out. */
  timeline: { phase: BattlePhase; tick: number }[];
  /** Defence lines in the province (from the trench level, 0–3; a city counts as three). */
  lines: number;
  /** Lines the attacker has broken, from the control percentage: 0–33 % = 0, 33–66 % = 1, 66–100 % = 2, 100 % = 3. */
  linesTaken: number;
  /** The defender spotted the buildup: +10 % defence in this battle. */
  detected: boolean;
  outcome: BattleOutcome | null;
  history: BattleSample[];
  log: BattleLogEntry[];
  supportFire: SupportFire[];
  /** Drone sorties and hits this battle, per side. */
  sorties: Record<Side, number>;
  droneHits: Record<Side, number>;
  /** Formations of each side in the province that are not in the front width. */
  reserves: { attacker: string[]; defender: string[] };
  /** Units that took part at some point, sorted. */
  attackers: string[];
  defenders: string[];
  /** Control gained this battle in hundredths of a percentage point (controlPct = this / 100 on top of the start). */
  controlCarry: number;
  /** Strength ratio last tick, basis points (10 000 = 1.0). */
  ratio: number;
  /** Battalions in the front width last tick. */
  widthAttacker: number;
  widthDefender: number;
  lossesAttacker: Casualties;
  lossesDefender: Casualties;
  /** Equipment lost, in hundredths of a percentage point of a formation, summed over formations. */
  equipmentLostAttacker: number;
  equipmentLostDefender: number;
  modifiers: ModifierView[];
}

export type WeatherKind = 'clear' | 'rain' | 'fog' | 'snow';

export interface Weather {
  kind: WeatherKind;
  /** Tick at which a new weather is drawn. */
  until: number;
}

/**
 * A bridge or dam (chapter 5 and 62). Condition 0–100 %: under 50 % the capacity is halved and
 * only light vehicles cross, at 0 % it is closed. Repairs take 14–90 days.
 */
export interface Bridge {
  id: string;
  kind: 'bridge' | 'dam';
  river: string;
  /** The two provinces it joins. */
  a: string;
  b: string;
  /** Position in map units (from OpenStreetMap). */
  x: number;
  y: number;
  road: RoadClass;
  /** 0–100 %. */
  condition: number;
  /** Supply capacity at full condition, points per day (1 point = 100 tonnes, chapter 42). */
  capacity: number;
  /** Repair in progress: condition at the start, hours done and hours needed. */
  repair: { from: number; elapsed: number; total: number } | null;
}

/** A battle plan as in HoI4: a front line of own provinces and an offensive arrow. */
export interface BattlePlan {
  id: string;
  side: Side;
  unitIds: string[];
  /** Own provinces along the drawn front line, in order. */
  front: string[];
  /** Enemy provinces along the offensive arrow, in order. */
  arrow: string[];
  executing: boolean;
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
  /** Bridges and dams over the rivers, keyed by id. */
  bridges: Record<string, Bridge>;
  /** Battles in progress, keyed by province id. */
  battles: Record<string, Battle>;
  nextBattleId: number;
  /** The last battles that ended, newest last (for the battle panel). */
  endedBattles: Battle[];
  /** Combat events of the last tick (docs/kamp.md, section 11). Cleared at the start of each tick. */
  combatEvents: CombatEvent[];
  nextCombatEventId: number;
  /** Weather per oblast id. */
  weather: Record<string, Weather>;
  /** Losses of each side so far. */
  casualties: Record<Side, Casualties>;
  /** Prisoners each side holds. */
  prisoners: Record<Side, number>;
  plans: Record<string, BattlePlan>;
}

/** Combat event types (docs/kamp.md, section 6). */
export const COMBAT_EVENT_TYPES = [
  'arty_fire',
  'arty_impact',
  'rocket_salvo',
  'direct_fire',
  'drone_hit',
  'drone_down',
  'vehicle_destroyed',
  'vehicle_damaged',
  'mine',
  'infantry_losses',
  'position_taken',
  'line_lost',
  'smoke',
  'ew_on',
  'breakthrough',
  'retreat',
  'rout',
  'surrender',
  'buildup_detected',
  'phase',
  'counterbattery',
  'interdiction',
] as const;
export type CombatEventType = (typeof COMBAT_EVENT_TYPES)[number];

/**
 * Something that happened in combat, for the map to play back and the battle log. Graphics only:
 * nothing in the simulation reads these back.
 */
export interface CombatEvent {
  /** Running number; the renderer seeds its own randomness with it. */
  id: number;
  tick: number;
  /** 0–59: when in the hour it happened. */
  subTick: number;
  /** Province of the battle, or null outside battles. */
  battle: string | null;
  type: CombatEventType;
  source: string | null;
  target: string | null;
  /** Where: an anchor in a province, or the province centre when anchor is null. */
  province: string;
  anchor: string | null;
  /** How big: drives the number of effects. Phase events carry the phase index. */
  magnitude: number;
  /** Equipment or unit type, for the right figure and the log. */
  equipment?: string;
}
