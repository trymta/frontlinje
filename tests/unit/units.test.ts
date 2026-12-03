// Units, move orders and movement over the real map (phase 2 gate: a group can cross the
// map, and it takes noticeably longer through marsh and over the Dnipro).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createGameState } from '../../src/sim/state';
import { enqueueOrder } from '../../src/sim/orders';
import { runTicks, step } from '../../src/sim/tick';
import { deserializeState, serializeState, stateChecksum } from '../../src/sim/save';
import { scenarioSchema } from '../../src/sim/scenario';
import { edgeFor, isHeavy, legCentihours, remainingCentihours, routeFor, unitSpeed } from '../../src/sim/movement';
import type { MapData } from '../../src/sim/mapTypes';
import type { GameState, Unit } from '../../src/sim/types';

const ROOT = path.resolve(import.meta.dirname, '../..');
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/map.json'), 'utf8')) as MapData;
const invasion = scenarioSchema.parse(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/scenarios/invasjonen-2022.json'), 'utf8')));
const city = (id: string) => map.cities.find((c) => c.id === id)!.provinceId!;

const fresh = (startDate?: string): GameState => {
  const s = createGameState(map.provinces, startDate ? { ...invasion, startDate } : invasion, { seed: 7, playerSide: 'UA' }, map.bridges);
  s.paused = false;
  return s;
};

/** Time along a fixed route at the current season. */
function legCostThrough(s: GameState, u: Unit, path: string[]): number {
  let at = u.province;
  let total = 0;
  for (const next of path) {
    const nb = s.provinces[at]!.neighbors.find((n) => n.id === next)!;
    total += legCentihours(s.provinces[at]!, s.provinces[next]!, unitSpeed(u), 'normal', edgeFor(s, nb, isHeavy(u)));
    at = next;
  }
  return total;
}

/** Run until the unit has no move order, return the number of ticks it took. */
function ticksToArrive(s: GameState, u: Unit, limit = 24 * 120): number {
  // Orders in the queue take effect at the start of the next tick.
  let n = 0;
  if (s.orderQueue.length) {
    step(s);
    n++;
  }
  while (u.move && n < limit) {
    step(s);
    n++;
  }
  if (u.move) throw new Error(`${u.id} did not arrive in ${limit} ticks`);
  return n;
}

describe('order of battle for Invasjonen', () => {
  const s = fresh();
  const units = Object.values(s.units);

  it('has both sides, with the Russian battalion groups', () => {
    const ru = units.filter((u) => u.side === 'RU');
    const ua = units.filter((u) => u.side === 'UA');
    expect(ru.filter((u) => u.template.startsWith('BTG'))).toHaveLength(122);
    expect(ru.filter((u) => u.template === 'DLNR')).toHaveLength(14);
    expect(ru.filter((u) => u.template === 'ARTB')).toHaveLength(10);
    expect(ru.filter((u) => u.template === 'RAKB')).toHaveLength(6);
    expect(ua.filter((u) => u.template === 'TER')).toHaveLength(25);
    expect(ua.length).toBeGreaterThan(60);
  });

  it('every unit stands in a province its side holds, or in the grey zone', () => {
    for (const u of units) {
      const p = s.provinces[u.province]!;
      expect(p.owner === u.side || p.greyZone, `${u.id} in ${u.province}`).toBe(true);
    }
  });

  it('places the axes roughly as in 2022', () => {
    const gomel = units.filter((u) => u.province === 'by_gomel' && u.side === 'RU');
    expect(gomel.length).toBeGreaterThanOrEqual(29);
    const crimea = units.filter((u) => s.provinces[u.province]!.oblast === 'crimea' || s.provinces[u.province]!.oblast === 'sevastopol');
    expect(crimea.filter((u) => u.template.startsWith('BTG'))).toHaveLength(25);
    expect(s.units['ua_92_mech']!.province.startsWith('UA63')).toBe(true); // Kharkiv oblast
  });

  it('men follow the template and the manning', () => {
    expect(s.units['ua_92_mech']!.men).toBe(4050); // 4 500 × 90 %
    expect(s.units['ru_38_mrb_btg1']!.men).toBe(640); // 800 × 80 %
  });

  it('has the February 2022 commanders', () => {
    expect(s.commanders.find((c) => c.hq === 'ua_supreme_command')?.person).toBe('ua_zaluzhnyi');
    expect(s.commanders.find((c) => c.hq === 'ru_general_staff')?.person).toBe('ru_gerasimov');
  });
});

describe('moving units', () => {
  it('a unit follows its route and arrives when the time is up', () => {
    const s = fresh('2022-06-01T04:00');
    const u = s.units['ua_103_ter']!; // Lviv
    const target = city('kharkiv');
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target });
    step(s);
    const eta = remainingCentihours(s, u) + 100; // one tick has already gone
    const ticks = ticksToArrive(s, u) + 1;
    expect(u.province).toBe(target);
    expect(ticks).toBe(Math.ceil(eta / 100));
    expect(ticks).toBeGreaterThan(24 * 10); // across Ukraine on foot takes weeks
  });

  it('a group crosses the map and every unit arrives', () => {
    const s = fresh('2022-06-01T04:00');
    const group = ['ua_14_mech', 'ua_26_art', 'ua_44_art', 'ua_19_msl']; // western Ukraine
    const target = city('zaporizhzhia');
    enqueueOrder(s, 'UA', { type: 'move', unitIds: group, target });
    runTicks(s, 24 * 30);
    for (const id of group) {
      expect(s.units[id]!.province, id).toBe(target);
      expect(s.units[id]!.move).toBeNull();
    }
  });

  it('takes noticeably longer through marsh', () => {
    // Same map with every province turned to marsh, so the route cannot go round it.
    const base = fresh('2022-06-01T04:00');
    const marsh = fresh('2022-06-01T04:00');
    for (const p of Object.values(marsh.provinces)) p.terrain = 'marsh';
    for (const p of Object.values(base.provinces)) p.terrain = 'plains';
    const target = city('kyiv');
    for (const s of [base, marsh]) enqueueOrder(s, 'UA', { type: 'move', unitIds: ['ua_14_mech'], target });
    const plainsTicks = ticksToArrive(base, base.units['ua_14_mech']!);
    const marshTicks = ticksToArrive(marsh, marsh.units['ua_14_mech']!);
    expect(base.units['ua_14_mech']!.province).toBe(target);
    expect(marshTicks).toBeGreaterThan(plainsTicks * 2); // marsh 0.4 against plains 1.0
  });

  it('the route goes round a marsh when that is quicker', () => {
    const s = fresh('2022-06-01T04:00');
    const u = s.units['ua_14_mech']!;
    const direct = routeFor(s, 'UA', unitSpeed(u), u.province, city('kyiv'))!;
    const middle = direct.path[Math.floor(direct.path.length / 2)]!;
    s.provinces[middle]!.terrain = 'marsh';
    const around = routeFor(s, 'UA', unitSpeed(u), u.province, city('kyiv'))!;
    expect(around.cost).toBeLessThanOrEqual(legCostThrough(s, u, direct.path));
  });

  it('crossing the Dnipro where there is no bridge takes two days more', () => {
    const s = fresh('2022-06-01T04:00');
    // Hrushivka (west bank) and Verkhnii Rohachyk (east bank) face each other across the
    // Kakhovka reservoir, far from the bridges at Zaporizhzhia and Nova Kakhovka.
    const [west, east] = ['UA1206009', 'UA6506005'];
    const edge = s.provinces[west]!.neighbors.find((n) => n.id === east)!;
    expect(edge.river).toBe('Dnipro');
    expect(edge.bridges).toBeUndefined();
    const withRiver = legCentihours(s.provinces[west]!, s.provinces[east]!, 60, 'normal', { river: 'Dnipro' });
    const without = legCentihours(s.provinces[west]!, s.provinces[east]!, 60, 'normal', undefined);
    expect(withRiver - without).toBe(4800);
    const u = s.units['ua_72_mech']!;
    u.province = west;
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target: east });
    const ticks = ticksToArrive(s, u);
    expect(u.province).toBe(east);
    expect(ticks).toBeGreaterThanOrEqual(48);
  });

  it('a group sent over the Dnipro takes noticeably longer than if the river were not there', () => {
    const group = ['ua_72_mech', 'ua_43_art', 'ua_4_ng'];
    const run = (dropRiver: boolean) => {
      const s = fresh('2022-06-01T04:00');
      if (dropRiver) for (const p of Object.values(s.provinces)) for (const n of p.neighbors) delete n.river;
      for (const id of group) s.units[id]!.province = 'UA1208001'; // Marhanets, west bank of the Kakhovka reservoir
      enqueueOrder(s, 'UA', { type: 'move', unitIds: group, target: 'UA2304013' }); // Kamianka-Dniprovska, east bank
      return ticksToArrive(s, s.units['ua_43_art']!);
    };
    const withRiver = run(false);
    const noRiver = run(true);
    expect(withRiver).toBeGreaterThan(noRiver + 24);
  });

  it('a Dnipro bridge is used: Kremenchuk is crossed without the river delay', () => {
    // Since phase 3 Kremenchuk is split at the Dnipro: the Kriukiv bridge joins the left-bank
    // city (UA5302011) and the right-bank part (UA5302011_rb, Kriukiv).
    const s = fresh('2022-06-01T04:00');
    const edge = s.provinces['UA5302011']!.neighbors.find((n) => n.id === 'UA5302011_rb')!;
    expect(edge.river).toBe('Dnipro');
    expect(edge.bridges).toContain('inf_kriukiv_bridge');
    const leg = legCentihours(s.provinces['UA5302011']!, s.provinces['UA5302011_rb']!, 60, 'normal', edgeFor(s, edge, true));
    expect(leg).toBeLessThan(4800);
  });

  it('the mud season slows a move off the main roads down, and never speeds one up', () => {
    // roads: 'none' = no main roads and poor local roads everywhere (roadQuality 50),
    // 'local' = the real local roads but no main roads, 'all' = the real map.
    const run = (date: string, roads: 'none' | 'local' | 'all') => {
      const s = fresh(date);
      for (const p of Object.values(s.provinces)) {
        if (roads === 'none') p.roadQuality = 50;
        if (roads !== 'all') for (const n of p.neighbors) delete n.road;
      }
      enqueueOrder(s, 'UA', { type: 'move', unitIds: ['ua_103_ter'], target: city('kyiv') });
      return ticksToArrive(s, s.units['ua_103_ter']!);
    };
    expect(run('2022-04-01T04:00', 'none')).toBeGreaterThan(run('2022-06-01T04:00', 'none') * 1.2);
    expect(run('2022-04-01T04:00', 'local')).toBeGreaterThan(run('2022-06-01T04:00', 'local') * 1.1);
    expect(run('2022-04-01T04:00', 'all')).toBeGreaterThanOrEqual(run('2022-06-01T04:00', 'all'));
  });

  it('motorised units drive from Kyiv to Poltava on the main road in a few days', () => {
    const s = fresh('2022-06-01T04:00');
    const u = s.units['ua_72_mech']!;
    u.province = city('kyiv');
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target: city('poltava') });
    step(s);
    const roadLegs = u.move!.path.length;
    const ticks = ticksToArrive(s, u) + 1;
    expect(roadLegs).toBeGreaterThan(5);
    expect(ticks).toBeLessThanOrEqual(4 * 24);
    expect(ticks).toBeGreaterThanOrEqual(2 * 24);
  });

  it('units cannot enter provinces the other side holds', () => {
    const s = fresh();
    const crimea = map.provinces.find((p) => p.oblast === 'crimea')!.id;
    enqueueOrder(s, 'UA', { type: 'move', unitIds: ['ua_28_mech'], target: crimea });
    enqueueOrder(s, 'RU', { type: 'move', unitIds: ['ru_38_mrb_btg1'], target: city('kyiv') });
    step(s);
    expect(s.units['ua_28_mech']!.move).toBeNull();
    expect(s.units['ru_38_mrb_btg1']!.move).toBeNull();
  });

  it('Russian units move through Belarus and Russia', () => {
    const s = fresh();
    enqueueOrder(s, 'RU', { type: 'move', unitIds: ['ru_38_mrb_btg1'], target: 'ru_belgorod_belgorod' });
    step(s);
    expect(s.units['ru_38_mrb_btg1']!.move).not.toBeNull();
    for (const id of [...s.units['ru_38_mrb_btg1']!.move!.path]) expect(s.provinces[id]!.owner).toBe('RU');
  });

  it('a side can only order its own units', () => {
    const s = fresh();
    enqueueOrder(s, 'UA', { type: 'move', unitIds: ['ru_38_mrb_btg1'], target: 'ru_smolensk' });
    step(s);
    expect(s.units['ru_38_mrb_btg1']!.move).toBeNull();
  });

  it('a new order half way into a province turns back when that is quicker', () => {
    const s = fresh('2022-06-01T04:00');
    const u = s.units['ua_72_mech']!;
    const start = u.province;
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target: city('odesa') });
    step(s);
    step(s);
    expect(u.move!.legTo).not.toBeNull();
    const elapsed = u.move!.legElapsed;
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target: start });
    step(s);
    expect(u.move?.returning ?? false).toBe(true);
    // Coming back takes as long as it took to get this far.
    const t = ticksToArrive(s, u);
    expect(u.province).toBe(start);
    expect(t).toBeLessThanOrEqual(Math.ceil(elapsed / 100));
  });

  it('stop: a unit that has just set out turns back', () => {
    const s = fresh('2022-06-01T04:00');
    const u = s.units['ua_72_mech']!;
    const start = u.province;
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [u.id], target: city('odesa') });
    step(s);
    enqueueOrder(s, 'UA', { type: 'stop', unitIds: [u.id] });
    ticksToArrive(s, u);
    expect(u.province).toBe(start);
  });

  it('is deterministic and survives save and load in the middle of a move', () => {
    const run = () => {
      const s = fresh();
      enqueueOrder(s, 'UA', { type: 'move', unitIds: ['ua_14_mech', 'ua_30_mech', 'ua_95_aa'], target: city('kyiv') });
      enqueueOrder(s, 'RU', { type: 'move', unitIds: ['ru_2_mrd_btg1', 'ru_4_td_btg1'], target: 'ru_kursk_kursk' });
      runTicks(s, 50);
      return s;
    };
    const a = run();
    const b = run();
    expect(stateChecksum(a)).toBe(stateChecksum(b));
    const c = deserializeState(serializeState(a));
    runTicks(a, 100);
    runTicks(c, 100);
    expect(stateChecksum(c)).toBe(stateChecksum(a));
  });
});
