import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createGameState } from '../../src/sim/state';
import { enqueueOrder } from '../../src/sim/orders';
import { runTicks, step } from '../../src/sim/tick';
import { deserializeState, serializeState, stateChecksum, SAVE_VERSION } from '../../src/sim/save';
import { scenarioSchema } from '../../src/sim/scenario';
import type { MapData } from '../../src/sim/mapTypes';

const ROOT = path.resolve(import.meta.dirname, '../..');
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
const scenario = (id: string) =>
  scenarioSchema.parse(JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/scenarios/${id}.json`), 'utf8')));

describe('game state', () => {
  it('is built from the map and a scenario', () => {
    const s = createGameState(map.provinces, scenario('invasjonen-2022'), { seed: 1, playerSide: 'UA' });
    expect(s.saveVersion).toBe(SAVE_VERSION);
    expect(Object.keys(s.provinces)).toHaveLength(map.provinces.length);
    const crimea = map.provinces.filter((p) => p.oblast === 'crimea' || p.oblast === 'sevastopol');
    expect(crimea.length).toBeGreaterThan(0);
    for (const p of crimea) expect(s.provinces[p.id]!.owner).toBe('RU');
    const kyiv = map.provinces.find((p) => p.oblast === 'kyiv_city')!;
    expect(s.provinces[kyiv.id]!.owner).toBe('UA');
    // Geometry stays out of the game state.
    expect(JSON.stringify(s)).not.toContain('polygons');
  });

  it('is serialisable: plain data that survives a JSON round trip', () => {
    const s = createGameState(map.provinces, scenario('forhandlinger-2026'), { seed: 9, playerSide: 'RU' });
    runTicks(s, 5);
    const copy = deserializeState(serializeState(s));
    expect(copy).toEqual(s);
    expect(stateChecksum(copy)).toBe(stateChecksum(s));
    expect(structuredClone(s)).toEqual(s);
  });

  it('refuses saves from another version', () => {
    const s = createGameState(map.provinces, scenario('sandkasse'), { seed: 1, playerSide: 'UA' });
    expect(() => deserializeState(JSON.stringify({ ...s, saveVersion: 999 }))).toThrow(/version/);
  });
});

describe('tick and order queue', () => {
  const fresh = () => createGameState(map.provinces, scenario('invasjonen-2022'), { seed: 1234, playerSide: 'UA' });

  it('advances one hour per tick', () => {
    const s = fresh();
    runTicks(s, 48);
    expect(s.tick).toBe(48);
  });

  it('applies orders at the start of their tick, in the order they were given', () => {
    const s = fresh();
    enqueueOrder(s, 'UA', { type: 'setSpeed', speed: 3 }, 2);
    enqueueOrder(s, 'RU', { type: 'setSpeed', speed: 5 }, 2);
    enqueueOrder(s, 'UA', { type: 'setPaused', paused: false });
    step(s);
    expect(s.paused).toBe(false);
    expect(s.speed).toBe(1);
    step(s);
    expect(s.speed).toBe(1);
    step(s);
    expect(s.speed).toBe(5); // same tick: later order wins
    expect(s.orderQueue).toHaveLength(0);
  });

  it('orders for the past take effect at the current tick', () => {
    const s = fresh();
    runTicks(s, 10);
    const o = enqueueOrder(s, 'UA', { type: 'setSpeed', speed: 2 }, 3);
    expect(o.tick).toBe(10);
  });

  it('is deterministic: same seed and orders give the same checksum', () => {
    const run = () => {
      const s = fresh();
      enqueueOrder(s, 'UA', { type: 'setSpeed', speed: 4 }, 5);
      enqueueOrder(s, 'RU', { type: 'setPaused', paused: false }, 7);
      runTicks(s, 200);
      return stateChecksum(s);
    };
    expect(run()).toBe(run());
    const other = fresh();
    other.seed = 1;
    expect(stateChecksum(other)).not.toBe(stateChecksum(fresh()));
  });
});
