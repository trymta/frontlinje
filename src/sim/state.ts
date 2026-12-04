// Building the initial GameState from map.json and a scenario.

import { seedRng } from './rng';
import { bridgeFromMap } from './bridges';
import { BALANCE } from './balance';
import { initWeather } from './environment';
import type { MapBridge, ProvinceAnchors } from './mapTypes';
import { registerAnchors } from './anchors';
import { stepPlacement } from './placement';
import type { Scenario } from './scenario';
import type { GameState, Province, ProvinceStatic, Side, Unit } from './types';
import { SAVE_VERSION } from './save';
import { templateInfo } from './unitTypes';
import { pctOf } from './fixed';

export interface NewGameOptions {
  seed: number;
  playerSide: Side;
}

/** Fields of map.json the simulation needs (the renderer reads the geometry). */
export type MapProvinceInput = ProvinceStatic & { polygons?: unknown; raionName?: unknown; anchors?: ProvinceAnchors };

export function createGameState(
  mapProvinces: readonly MapProvinceInput[],
  scenario: Scenario,
  options: NewGameOptions,
  mapBridges: readonly MapBridge[] = [],
): GameState {
  const provinces: Record<string, Province> = {};
  // Anchor points live in a registry, like the geometry they come from.
  registerAnchors(mapProvinces);
  for (const mp of mapProvinces) {
    // Copy static fields only; geometry stays out of GameState.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { polygons, raionName, anchors, ...stat } = mp;
    const control = scenario.provinceControl[mp.id];
    // Belarusian territory is held by neither side at the start; it is drawn as Belarus.
    // In GameState it belongs to Russia's side of the map until Belarus becomes an actor.
    const defaultOwner: Side = mp.country === 'UA' ? 'UA' : 'RU';
    provinces[mp.id] = {
      ...stat,
      neighbors: stat.neighbors.map((n) => (n.bridges ? { ...n, bridges: [...n.bridges] } : { ...n })),
      factoryIds: [...stat.factoryIds],
      center: [stat.center[0], stat.center[1]],
      owner: control?.owner ?? defaultOwner,
      controlPct: control?.controlPct ?? 0,
      greyZone: control?.greyZone ?? false,
      fortifications: { trenches: 0, mines: 0, obstacles: 0 },
      wear: 0,
    };
  }
  const bridges: GameState['bridges'] = {};
  for (const mb of [...mapBridges].sort((a, b) => (a.id < b.id ? -1 : 1))) if (provinces[mb.a] && provinces[mb.b]) bridges[mb.id] = bridgeFromMap(mb);
  // Bridges named on a border but not passed in (callers that only have the provinces) get an
  // object too, placed between the two centres, so the crossing never silently disappears.
  for (const id of Object.keys(provinces).sort())
    for (const n of provinces[id]!.neighbors)
      for (const bid of n.bridges ?? []) {
        if (bridges[bid] || id > n.id) continue;
        const a = provinces[id]!;
        const c = provinces[n.id]!;
        bridges[bid] = bridgeFromMap({
          id: bid,
          kind: 'bridge',
          river: n.river ?? '',
          a: id,
          b: n.id,
          x: Math.floor((a.center[0] + c.center[0]) / 2),
          y: Math.floor((a.center[1] + c.center[1]) / 2),
          road: n.road ?? 'secondary',
          osmName: '',
        });
      }
  const state: GameState = {
    saveVersion: SAVE_VERSION,
    scenarioId: scenario.id,
    startDate: scenario.startDate,
    tick: 0,
    speed: 1,
    paused: true,
    seed: options.seed >>> 0,
    rng: seedRng(options.seed),
    playerSide: options.playerSide,
    provinces,
    orderQueue: [],
    nextOrderSeq: 0,
    eventLog: [],
    units: buildUnits(scenario, provinces),
    commanders: (scenario.commanders ?? []).map((c) => ({ hq: c.hq, side: c.side, person: c.person, role: c.role, sectors: [...c.sectors] })),
    bridges,
    battles: {},
    nextBattleId: 1,
    endedBattles: [],
    combatEvents: [],
    nextCombatEventId: 1,
    weather: {},
    casualties: { UA: { killed: 0, wounded: 0, missing: 0 }, RU: { killed: 0, wounded: 0, missing: 0 } },
    prisoners: { UA: 0, RU: 0 },
    plans: {},
  };
  initWeather(state);
  stepPlacement(state);
  return state;
}

/** Units from the scenario's order of battle. Men = template strength × manning. */
export function buildUnits(scenario: Scenario, provinces: Record<string, Province>): Record<string, Unit> {
  const units: Record<string, Unit> = {};
  const rows = [...(scenario.units ?? [])].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const r of rows) {
    if (units[r.id]) throw new Error(`duplicate unit id ${r.id}`);
    if (!provinces[r.province]) throw new Error(`unit ${r.id} stands in unknown province ${r.province}`);
    const t = templateInfo(r.template);
    if (t.side !== r.side) throw new Error(`unit ${r.id} (${r.side}) uses ${t.side} template ${r.template}`);
    units[r.id] = makeUnit({
      id: r.id,
      side: r.side,
      name: r.nameRef.sub ? { list: r.nameRef.list, n: r.nameRef.n, sub: r.nameRef.sub } : { list: r.nameRef.list, n: r.nameRef.n },
      template: r.template,
      province: r.province,
      sector: r.sector,
      manning: r.manning,
      equipmentFill: r.equipmentFill,
      experience: r.experience,
      commander: r.commander,
    });
  }
  return units;
}

export interface NewUnit {
  id: string;
  side: Side;
  name: Unit['name'];
  template: string;
  province: string;
  sector: string;
  /** 0–100 %. */
  manning: number;
  equipmentFill: number;
  experience: number;
  commander: string | null;
}

/** A unit at rest with full morale for its side's base. Organisation starts from manning (2022 BTGs start low). */
export function makeUnit(r: NewUnit): Unit {
  const t = templateInfo(r.template);
  return {
    id: r.id,
    side: r.side,
    name: r.name,
    template: r.template,
    type: t.type,
    province: r.province,
    sector: r.sector,
    men: pctOf(t.men, r.manning),
    equipmentFill: r.equipmentFill * 100,
    org: Math.min(100, 20 + r.manning) * 100,
    experience: r.experience,
    fatigue: 0,
    morale: BALANCE.recovery.moraleBase,
    commander: r.commander,
    move: null,
    attack: null,
    dug: false,
    readyIn: 0,
    exploitUntil: 0,
    recovering: [],
    plan: null,
    mission: 'support',
    firedAt: -1000,
    stance: 'line',
    posture: 'rest',
    slots: [],
    slotsProvince: r.province,
  };
}
