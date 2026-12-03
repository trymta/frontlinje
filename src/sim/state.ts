// Building the initial GameState from map.json and a scenario.

import { seedRng } from './rng';
import type { Scenario } from './scenario';
import type { GameState, Province, ProvinceStatic, Side } from './types';
import { SAVE_VERSION } from './save';

export interface NewGameOptions {
  seed: number;
  playerSide: Side;
}

/** Fields of map.json the simulation needs (the renderer reads the geometry). */
export type MapProvinceInput = ProvinceStatic & { polygons?: unknown; center?: unknown; raionName?: unknown };

export function createGameState(
  mapProvinces: readonly MapProvinceInput[],
  scenario: Scenario,
  options: NewGameOptions,
): GameState {
  const provinces: Record<string, Province> = {};
  for (const mp of mapProvinces) {
    // Copy static fields only; geometry stays out of GameState.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { polygons, center, raionName, ...stat } = mp;
    const control = scenario.provinceControl[mp.id];
    // Belarusian territory is held by neither side at the start; it is drawn as Belarus.
    // In GameState it belongs to Russia's side of the map until Belarus becomes an actor.
    const defaultOwner: Side = mp.country === 'UA' ? 'UA' : 'RU';
    provinces[mp.id] = {
      ...stat,
      neighbors: stat.neighbors.map((n) => ({ ...n })),
      factoryIds: [...stat.factoryIds],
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
  };
}
