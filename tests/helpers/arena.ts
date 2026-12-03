// A test arena on the real map: the Invasjonen scenario with every unit removed, so a test can
// place its own formations and set who holds which province.
import fs from 'node:fs';
import path from 'node:path';
import { createGameState, makeUnit } from '../../src/sim/state';
import { scenarioSchema } from '../../src/sim/scenario';
import type { MapData } from '../../src/sim/mapTypes';
import type { GameState, Side, Unit } from '../../src/sim/types';

const ROOT = path.resolve(import.meta.dirname, '../..');
export const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
export const invasion = scenarioSchema.parse(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/scenarios/invasjonen-2022.json'), 'utf8')));
export const city = (id: string) => map.cities.find((c) => c.id === id)!.provinceId!;

export function arena(seed = 1, startDate = '2022-06-01T04:00'): GameState {
  const s = createGameState(map.provinces, { ...invasion, startDate }, { seed, playerSide: 'UA' }, map.bridges);
  s.units = {};
  s.paused = false;
  return s;
}

let n = 0;
export function place(s: GameState, side: Side, template: string, province: string, opts: Partial<{ manning: number; fill: number; exp: number; id: string }> = {}): Unit {
  const id = opts.id ?? `${side.toLowerCase()}_t${++n}_${template.toLowerCase()}`;
  const u = makeUnit({
    id,
    side,
    name: { list: 'test', n },
    template,
    province,
    sector: 'test',
    manning: opts.manning ?? 90,
    equipmentFill: opts.fill ?? 100,
    experience: opts.exp ?? 2,
    commander: null,
  });
  u.org = 10_000;
  s.units[id] = u;
  return u;
}

/** Give every province in the list to a side. */
export function hold(s: GameState, side: Side, ids: string[]): void {
  for (const id of ids) {
    s.provinces[id]!.owner = side;
    s.provinces[id]!.controlPct = 0;
    s.provinces[id]!.greyZone = false;
  }
}
