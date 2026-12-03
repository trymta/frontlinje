// Building the initial GameState from map.json and a scenario.

import { seedRng } from './rng';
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
export type MapProvinceInput = ProvinceStatic & { polygons?: unknown; raionName?: unknown };

export function createGameState(
  mapProvinces: readonly MapProvinceInput[],
  scenario: Scenario,
  options: NewGameOptions,
): GameState {
  const provinces: Record<string, Province> = {};
  for (const mp of mapProvinces) {
    // Copy static fields only; geometry stays out of GameState.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { polygons, raionName, ...stat } = mp;
    const control = scenario.provinceControl[mp.id];
    // Belarusian territory is held by neither side at the start; it is drawn as Belarus.
    // In GameState it belongs to Russia's side of the map until Belarus becomes an actor.
    const defaultOwner: Side = mp.country === 'UA' ? 'UA' : 'RU';
    provinces[mp.id] = {
      ...stat,
      neighbors: stat.neighbors.map((n) => ({ ...n })),
      factoryIds: [...stat.factoryIds],
      center: [stat.center[0], stat.center[1]],
      owner: control?.owner ?? defaultOwner,
      controlPct: control?.controlPct ?? 0,
      greyZone: control?.greyZone ?? false,
      fortifications: { trenches: 0, mines: 0, obstacles: 0 },
    };
  }
  return {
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
  };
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
    units[r.id] = {
      id: r.id,
      side: r.side,
      name: r.nameRef.sub ? { list: r.nameRef.list, n: r.nameRef.n, sub: r.nameRef.sub } : { list: r.nameRef.list, n: r.nameRef.n },
      template: r.template,
      type: t.type,
      province: r.province,
      sector: r.sector,
      men: pctOf(t.men, r.manning),
      manning: r.manning,
      equipmentFill: r.equipmentFill,
      // Organisation follows manning until phase 3 brings rest and combat (2022 BTGs start low).
      org: Math.min(100, 20 + r.manning),
      experience: r.experience,
      commander: r.commander,
      move: null,
    };
  }
  return units;
}
