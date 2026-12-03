// Phase 3 systems around the battles: bridges as objects, fortifications, weather and
// daylight, fog of war, the drone zone, concentrations and battle plans. The expected numbers
// come from the design documents (chapters 4 and 5 in docs/spilldesign.md, chapter 62 in
// docs/spilldesign2.md, Tåke av krig and Frontlinjer og kampplaner in docs/design.md).
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../../src/sim/balance';
import { bridgeCapacity, bridgeUsable, canDemolish, damageBridge, repairHours, stepBridges } from '../../src/sim/bridges';
import { captureProvince, stepConcentration, stepDroneZone } from '../../src/sim/combat';
import { hasFoliage, initWeather, isNight, localHour, oblastIds, stepWeather } from '../../src/sim/environment';
import { addPoints, digCentipointsPerDay, stepFortifications } from '../../src/sim/fortifications';
import { distanceToSideKm10, isFrontProvince } from '../../src/sim/frontline';
import { intelMap } from '../../src/sim/intel';
import { edgeFor, isHeavy, legCentihours, orderMove } from '../../src/sim/movement';
import { enqueueOrder } from '../../src/sim/orders';
import { step } from '../../src/sim/tick';
import { FORT_LEVEL, type Bridge, type GameState, type Province } from '../../src/sim/types';
import { arena, city, hold, map, place } from '../helpers/arena';

const ONE_DAY = 24;

function clearSkies(s: GameState): void {
  for (const o of oblastIds(s)) s.weather[o] = { kind: 'clear', until: 1_000_000 };
}

/** A plains province in Poltava oblast with a plains neighbour across a land border. */
function plainsPair(): { p: string; q: string } {
  const terrain = new Map(map.provinces.map((x) => [x.id, x.terrain]));
  for (const x of map.provinces.filter((y) => y.oblast === 'poltava' && y.terrain === 'plains')) {
    const n = x.neighbors.find((y) => !y.river && terrain.get(y.id) === 'plains');
    if (n) return { p: x.id, q: n.id };
  }
  throw new Error('no plains pair');
}

/** A plains province far from the front (Lviv oblast). */
function rearPlains(s: GameState): string {
  return Object.values(s.provinces).find((x) => x.oblast === 'lviv' && x.terrain === 'plains')!.id;
}

const bridge = (over: Partial<Bridge> = {}): Bridge => ({
  id: 'inf_test',
  kind: 'bridge',
  river: 'Dnipro',
  a: 'x',
  b: 'y',
  x: 0,
  y: 0,
  road: 'trunk',
  condition: 100,
  capacity: 40,
  repair: null,
  ...over,
});

// ---------------------------------------------------------------------------

describe('bridges as objects', () => {
  it('the named bridges in the cities exist, and every bridge is in the game state', () => {
    const ids = new Set((map.bridges ?? []).map((b) => b.id));
    for (const id of [
      'inf_paton_bridge',
      'inf_metro_bridge',
      'inf_darnytskyi_bridge',
      'inf_pivdennyi_bridge_kyiv',
      'inf_podilskyi_bridge',
      'inf_pivnichnyi_bridge',
      'inf_dnipro_old_bridge',
      'inf_pivdennyi_bridge_dnipro',
      'inf_dniprohes_dam',
      'inf_kriukiv_bridge',
      'inf_antonivskyi_bridge',
      'inf_kakhovka_dam',
      'inf_kerch_bridge',
    ])
      expect(ids, id).toContain(id);
    const s = arena();
    expect(Object.keys(s.bridges).sort()).toEqual([...ids].sort());
    for (const b of Object.values(s.bridges)) {
      expect(b.condition).toBe(100);
      expect(b.capacity).toBe(BALANCE.bridges.capacity[b.road]);
    }
  });

  it('every bridge sits on a river border between its two provinces, which lists it', () => {
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    for (const b of map.bridges ?? []) {
      const nb = byId.get(b.a)!.neighbors.find((n) => n.id === b.b);
      expect(nb, b.id).toBeDefined();
      expect(nb!.river).toBe(b.river);
      expect(nb!.bridges).toContain(b.id);
      const back = byId.get(b.b)!.neighbors.find((n) => n.id === b.a)!;
      expect(back.bridges).toContain(b.id);
    }
  });

  it('cities on the Dnipro are split at the river, and the halves are joined only by bridges', () => {
    const split = map.provinces.filter((p) => /_(lb|rb)$/.test(p.id));
    expect(split.length).toBeGreaterThanOrEqual(8);
    for (const half of split) {
      const parent = map.provinces.find((p) => p.id === half.id.replace(/_(lb|rb)$/, ''))!;
      expect(parent.bank).toBeDefined();
      expect(half.bank).toBeDefined();
      expect(half.bank).not.toBe(parent.bank);
      const nb = parent.neighbors.find((n) => n.id === half.id)!;
      expect(nb.river).toBe('Dnipro');
      expect(nb.bridges?.length ?? 0, half.id).toBeGreaterThan(0);
    }
    // Kyiv has six bridges between the banks.
    const kyiv = map.provinces.find((p) => p.id === 'UA8000000')!.neighbors.find((n) => n.id === 'UA8000000_lb')!;
    expect(kyiv.bridges!.length).toBe(6);
    expect(city('kyiv')).toMatch(/^UA8000000/);
  });

  it('50–100 % open, under 50 % half capacity and light vehicles only, 0 % closed', () => {
    expect(bridgeUsable(bridge({ condition: 100 }), true)).toBe(true);
    expect(bridgeUsable(bridge({ condition: 50 }), true)).toBe(true);
    expect(bridgeUsable(bridge({ condition: 49 }), true)).toBe(false);
    expect(bridgeUsable(bridge({ condition: 49 }), false)).toBe(true);
    expect(bridgeUsable(bridge({ condition: 1 }), false)).toBe(true);
    expect(bridgeUsable(bridge({ condition: 0 }), false)).toBe(false);
    expect(bridgeUsable(undefined, false)).toBe(false);
    expect(bridgeCapacity(bridge({ condition: 80 }))).toBe(40);
    expect(bridgeCapacity(bridge({ condition: 30 }))).toBe(20);
    expect(bridgeCapacity(bridge({ condition: 0 }))).toBe(0);
  });

  it('repair takes 14 days for light damage up to 90 days from 0 %, linear in the damage', () => {
    expect(repairHours(100)).toBe(14 * 24);
    expect(repairHours(0)).toBe(90 * 24);
    expect(repairHours(50)).toBe(52 * 24);
  });

  it('a heavy unit cannot use a bridge under 50 % and pays the river crossing; light units still can', () => {
    const s = arena();
    const nb = s.provinces['UA5302011']!.neighbors.find((n) => n.id === 'UA5302011_rb')!;
    const a = s.provinces['UA5302011']!;
    const b = s.provinces['UA5302011_rb']!;
    const v = 60;
    const intact = legCentihours(a, b, v, 'normal', edgeFor(s, nb, true));
    s.bridges['inf_kriukiv_bridge']!.condition = 30;
    expect(edgeFor(s, nb, true).bridge).toBeUndefined();
    expect(edgeFor(s, nb, false).bridge).toBe('inf_kriukiv_bridge');
    expect(legCentihours(a, b, v, 'normal', edgeFor(s, nb, true))).toBeGreaterThanOrEqual(intact + BALANCE.movement.riverHoursNoBridge * 100 - 1000);
    s.bridges['inf_kriukiv_bridge']!.condition = 0;
    expect(edgeFor(s, nb, false).bridge).toBeUndefined();
    expect(isHeavy(place(s, 'UA', 'MEK22', a.id))).toBe(true);
    expect(isHeavy(place(s, 'UA', 'MOT22', a.id))).toBe(false);
  });

  it('a side can blow a bridge at a province it holds, not one the enemy holds at both ends', () => {
    const s = arena();
    expect(canDemolish(s, 'RU', 'inf_kriukiv_bridge')).toBe(false);
    enqueueOrder(s, 'RU', { type: 'demolishBridge', bridgeId: 'inf_kriukiv_bridge' });
    step(s);
    expect(s.bridges['inf_kriukiv_bridge']!.condition).toBe(100);
    enqueueOrder(s, 'UA', { type: 'demolishBridge', bridgeId: 'inf_kriukiv_bridge' });
    step(s);
    expect(s.bridges['inf_kriukiv_bridge']!.condition).toBe(0);
    expect(s.eventLog.some((e) => e.key === 'event.bridgeDestroyed' && e.params?.bridge === 'inf_kriukiv_bridge')).toBe(true);
  });

  it('a blown bridge is repaired in 90 days when one side holds both ends, not while they are split', () => {
    const s = arena();
    damageBridge(s, 'inf_kriukiv_bridge', 100);
    const br = s.bridges['inf_kriukiv_bridge']!;
    // Split ends: no repair.
    hold(s, 'RU', ['UA5302011_rb']);
    for (let t = 0; t < 10 * ONE_DAY; t++, s.tick++) stepBridges(s);
    expect(br.condition).toBe(0);
    hold(s, 'UA', ['UA5302011_rb']);
    for (let t = 0; t < 45 * ONE_DAY; t++, s.tick++) stepBridges(s);
    expect(br.condition).toBe(50);
    for (let t = 0; t < 45 * ONE_DAY - 1; t++, s.tick++) stepBridges(s);
    expect(br.condition).toBeLessThan(100);
    stepBridges(s);
    expect(br.condition).toBe(100);
    expect(br.repair).toBeNull();
  });

  it('damage on a bridge under repair starts the repair again', () => {
    const s = arena();
    damageBridge(s, 'inf_paton_bridge', 40);
    for (let t = 0; t < 5 * ONE_DAY; t++, s.tick++) stepBridges(s);
    const mid = s.bridges['inf_paton_bridge']!.condition;
    expect(mid).toBeGreaterThan(60);
    damageBridge(s, 'inf_paton_bridge', 30);
    expect(s.bridges['inf_paton_bridge']!.condition).toBe(mid - 30);
    expect(s.bridges['inf_paton_bridge']!.repair).toBeNull();
  });
});

// ---------------------------------------------------------------------------

describe('fortifications (chapter 4)', () => {
  const plains = { terrain: 'plains' } as Pick<Province, 'terrain'>;

  it('four combat battalions on plains dig 8 points a day; engineers more than double it', () => {
    const s = arena();
    const where = rearPlains(s);
    const dig = digCentipointsPerDay; // hundredths of a point
    const ter = place(s, 'UA', 'TER', where); // 4 battalions, no engineers
    expect(dig([ter], plains, false, false)).toBe(800);
    const eng = place(s, 'UA', 'ING', where);
    expect(dig([ter, eng], plains, false, false)).toBe(1800);
    expect(dig([ter, eng], plains, false, false)).toBeGreaterThan(2 * 800);
    // Ground and fire: city 0.8, frozen 0.5, marsh 0.3, under fire 0.5.
    expect(dig([ter], { terrain: 'urban' }, false, false)).toBe(640);
    expect(dig([ter], plains, true, false)).toBe(400);
    expect(dig([ter], { terrain: 'marsh' }, false, false)).toBe(240);
    expect(dig([ter], plains, false, true)).toBe(400);
  });

  it('8 points a day: level 1 in 3 days, level 2 in about a week, level 3 in about 18 days, level 5 in over two months', () => {
    const daysTo = (level: number) => {
      let lv = 0;
      for (let d = 1; d < 200; d++) {
        lv = addPoints(lv, 800, 5);
        if (lv >= level * FORT_LEVEL) return d;
      }
      return Infinity;
    };
    expect(daysTo(1)).toBe(3); // 20 points
    expect(daysTo(2)).toBe(8); // 60 points: 7.5 days
    expect(daysTo(3)).toBe(18); // 140 points: 17.5 days
    // 600 points: 75 days (the last level loses up to one ten-thousandth a day to rounding).
    expect(daysTo(5)).toBeGreaterThanOrEqual(75);
    expect(daysTo(5)).toBeLessThanOrEqual(76);
    // Half a level from 4: 150 of the 300 points between level 4 and 5.
    expect(addPoints(4 * FORT_LEVEL, 15_000, 5)).toBe(45_000);
  });

  it('marsh holds at most level 2', () => {
    expect(addPoints(0, 1_000_000, BALANCE.fortifications.maxLevel.marsh)).toBe(2 * FORT_LEVEL);
    expect(BALANCE.fortifications.maxLevel.marsh).toBe(2);
  });

  it('dug-in units build trenches once a day; engineers also lay mines and obstacles', () => {
    const s = arena();
    clearSkies(s);
    const where = rearPlains(s);
    place(s, 'UA', 'TER', where).dug = true;
    const p = s.provinces[where]!;
    let midnights = 0;
    for (let t = 0; t < 3 * ONE_DAY; t++) {
      step(s);
      if (localHour(s) === 0) midnights++;
    }
    expect(midnights).toBe(3);
    expect(p.fortifications.trenches).toBe(11_000); // 24 points: level 1 at 20, then 4 of the 40 to level 2
    expect(p.fortifications.mines).toBe(0);
    place(s, 'UA', 'ING', where).dug = true;
    for (let t = 0; t < ONE_DAY; t++) step(s);
    expect(p.fortifications.mines).toBeGreaterThan(0);
    expect(p.fortifications.obstacles).toBeGreaterThan(0);
  });

  it('units that are not dug in do not build', () => {
    const s = arena();
    const where = rearPlains(s);
    place(s, 'UA', 'TER', where);
    for (let t = 0; t < 3 * ONE_DAY; t++) step(s);
    expect(s.provinces[where]!.fortifications.trenches).toBe(0);
  });

  it('empty trenches lose 0.1 level a week; a captured province loses two levels', () => {
    const s = arena();
    const where = rearPlains(s);
    s.provinces[where]!.fortifications.trenches = 30_000;
    for (let t = 0; t < 8 * ONE_DAY; t++) step(s);
    expect(s.provinces[where]!.fortifications.trenches).toBe(30_000 - BALANCE.fortifications.decayPerWeek);
    captureProvince(s, where, 'RU', [], false);
    expect(s.provinces[where]!.fortifications.trenches).toBe(30_000 - BALANCE.fortifications.decayPerWeek - 2 * FORT_LEVEL);
  });

  it('runs at local midnight only', () => {
    const s = arena(1, '2022-06-01T04:00');
    const where = rearPlains(s);
    place(s, 'UA', 'TER', where).dug = true;
    stepFortifications(s);
    expect(s.provinces[where]!.fortifications.trenches).toBe(0);
  });
});

// ---------------------------------------------------------------------------

describe('weather, daylight and foliage', () => {
  it('every oblast has weather lasting 1–5 days, and the draw is deterministic', () => {
    const a = arena(7);
    const b = arena(7);
    expect(a.weather).toEqual(b.weather);
    for (const w of Object.values(a.weather)) {
      expect(w.until - a.tick).toBeGreaterThanOrEqual(24);
      expect(w.until - a.tick).toBeLessThanOrEqual(5 * 24);
    }
    for (let t = 0; t < 30 * ONE_DAY; t++) {
      step(a);
      step(b);
    }
    expect(a.weather).toEqual(b.weather);
    const c = arena(8);
    for (let t = 0; t < 30 * ONE_DAY; t++) step(c);
    expect(c.weather).not.toEqual(a.weather);
  });

  it('all kinds of weather turn up over a summer, and rain falls as snow in winter', () => {
    const s = arena(3, '2022-06-01T04:00');
    const kinds = new Set<string>();
    for (let t = 0; t < 60 * ONE_DAY; t++) {
      step(s);
      for (const w of Object.values(s.weather)) kinds.add(w.kind);
    }
    expect([...kinds].sort()).toEqual(['clear', 'fog', 'rain']);
    const w = arena(3, '2023-01-01T04:00');
    const winter = new Set<string>();
    for (let t = 0; t < 40 * ONE_DAY; t++) {
      stepWeather(w);
      w.tick++;
      for (const x of Object.values(w.weather)) winter.add(x.kind);
    }
    expect(winter.has('rain')).toBe(false);
    expect(winter.has('snow')).toBe(true);
  });

  it('weather changes only at local midnight', () => {
    const s = arena(2, '2022-06-01T04:00');
    for (const o of oblastIds(s)) s.weather[o] = { kind: 'fog', until: s.tick };
    stepWeather(s); // 06:00 local: no change
    expect(Object.values(s.weather).every((w) => w.kind === 'fog')).toBe(true);
    initWeather(s);
    expect(Object.values(s.weather).some((w) => w.kind !== 'fog')).toBe(true);
  });

  it('night follows the daylight table: 16 hours of day in June, 8 in December (local time, UTC+2)', () => {
    const night = (date: string) => isNight(arena(1, date));
    // June: day from 04:00 to 20:00 local = 02:00 to 18:00 UTC.
    expect(night('2022-06-01T01:00')).toBe(true);
    expect(night('2022-06-01T02:00')).toBe(false);
    expect(night('2022-06-01T17:00')).toBe(false);
    expect(night('2022-06-01T18:00')).toBe(true);
    // December: day from 08:00 to 16:00 local = 06:00 to 14:00 UTC.
    expect(night('2022-12-10T05:00')).toBe(true);
    expect(night('2022-12-10T06:00')).toBe(false);
    expect(night('2022-12-10T14:00')).toBe(true);
  });

  it('leaves on the trees from May to September', () => {
    expect(hasFoliage(arena(1, '2022-06-01T04:00'))).toBe(true);
    expect(hasFoliage(arena(1, '2022-04-20T04:00'))).toBe(false);
    expect(hasFoliage(arena(1, '2022-12-01T04:00'))).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe('fog of war: unknown, detected, identified', () => {
  it('next to own units the enemy is identified; within drone range it is detected', () => {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    const ru = place(s, 'RU', 'BTGM', q);
    expect(intelMap(s, 'UA').get(ru.id)).toBe('detected'); // no UA unit near, but UA land next door
    const ua = place(s, 'UA', 'MEK22', p);
    expect(intelMap(s, 'UA').get(ru.id)).toBe('identified');
    expect(intelMap(s, 'UA').get(ua.id)).toBe('identified'); // own units
    expect(intelMap(s, 'RU').get(ua.id)).toBe('identified');
  });

  it('far from own territory the enemy is unknown', () => {
    const s = arena();
    clearSkies(s);
    const far = Object.values(s.provinces).find((x) => x.owner === 'RU' && distanceToSideKm10(s, x.id, 'UA') === Infinity)!;
    const ru = place(s, 'RU', 'BTGM', far.id);
    expect(intelMap(s, 'UA').get(ru.id)).toBe('unknown');
  });

  it('forest hides units at night: detected, not identified', () => {
    const s = arena(1, '2022-06-01T22:00'); // midnight local
    clearSkies(s);
    expect(isNight(s)).toBe(true);
    const forest = map.provinces.find((x) => x.country === 'UA' && x.terrain === 'forest' && x.neighbors.some((n) => !n.river))!;
    const from = forest.neighbors.find((n) => !n.river)!.id;
    hold(s, 'RU', [forest.id]);
    place(s, 'UA', 'MEK22', from);
    const ru = place(s, 'RU', 'BTGM', forest.id);
    expect(intelMap(s, 'UA').get(ru.id)).toBe('detected');
  });

  it('bad weather halves the drone range', () => {
    const s = arena();
    clearSkies(s);
    // An enemy province 8–15 km from own land: seen in clear weather, not in fog.
    const cand = Object.values(s.provinces).find((x) => {
      if (x.owner !== 'RU') return false;
      const d = distanceToSideKm10(s, x.id, 'UA');
      return d > 80 && d <= 150;
    });
    expect(cand).toBeDefined();
    const ru = place(s, 'RU', 'BTGM', cand!.id);
    expect(intelMap(s, 'UA').get(ru.id)).toBe('detected');
    s.weather[cand!.oblast] = { kind: 'fog', until: 1_000_000 };
    expect(intelMap(s, 'UA').get(ru.id)).toBe('unknown');
  });

  it('Ukraine sees big concentrations within 60 km through Western satellites; Russia does not', () => {
    const s = arena();
    clearSkies(s);
    const ruSide = Object.values(s.provinces).find((x) => {
      if (x.owner !== 'RU') return false;
      const d = distanceToSideKm10(s, x.id, 'UA');
      return d > 150 && d <= 600;
    })!;
    const few = place(s, 'RU', 'BTGM', ruSide.id);
    expect(intelMap(s, 'UA').get(few.id)).toBe('unknown');
    for (let i = 0; i < 5; i++) place(s, 'RU', 'BTGM', ruSide.id);
    expect(intelMap(s, 'UA').get(few.id)).toBe('detected');
    const uaSide = Object.values(s.provinces).find((x) => {
      if (x.owner !== 'UA') return false;
      const d = distanceToSideKm10(s, x.id, 'RU');
      return d > 150 && d <= 600;
    })!;
    const big = place(s, 'UA', 'MEK22', uaSide.id);
    place(s, 'UA', 'MEK22', uaSide.id);
    expect(intelMap(s, 'RU').get(big.id)).toBe('unknown');
  });
});

// ---------------------------------------------------------------------------

describe('drone zone and concentrations', () => {
  it('vehicles on the move within 15 km of the enemy lose about 2 % of their equipment a day', () => {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    expect(isFrontProvince(s, p)).toBe(true);
    const u = place(s, 'UA', 'MEK22', p);
    const rear = place(s, 'UA', 'MEK22', rearPlains(s));
    const still = place(s, 'UA', 'MEK22', p);
    orderMove(s, u, rearPlains(s));
    orderMove(s, rear, s.provinces[rear.province]!.neighbors[0]!.id);
    expect(u.move).not.toBeNull();
    for (let t = 0; t < ONE_DAY; t++) stepDroneZone(s);
    const lost = 10_000 - u.equipmentFill;
    expect(lost).toBeGreaterThanOrEqual(150);
    expect(lost).toBeLessThanOrEqual(250);
    expect(rear.equipmentFill).toBe(10_000);
    expect(still.equipmentFill).toBe(10_000);
  });

  it('foot infantry loses less than vehicles in the drone zone', () => {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    const ter = place(s, 'UA', 'TER', p);
    orderMove(s, ter, rearPlains(s));
    for (let t = 0; t < 10 * ONE_DAY; t++) stepDroneZone(s);
    const lost = 10_000 - ter.equipmentFill;
    expect(lost).toBeGreaterThan(0);
    expect(lost).toBeLessThan(10 * 200);
  });

  it('too many battalions in a front province are found and shelled; the same force in the rear is not', () => {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    // The limit is 1.5 × the front width (12 on plains) per 400 km² of province: go well above it.
    const k = BALANCE.droneZone.concentration;
    const limit = Math.ceil((12 * k.limitPctOfWidth * Math.max(1, Math.round(s.provinces[p]!.areaKm2 / k.referenceAreaKm2))) / 100);
    const n = Math.ceil(limit / 5) + 4; // MEK22 has 5 battalions
    const front = Array.from({ length: n }, () => place(s, 'UA', 'MEK22', p));
    const rear = Array.from({ length: n }, () => place(s, 'UA', 'MEK22', rearPlains(s)));
    const men0 = front[0]!.men;
    for (let t = 0; t < ONE_DAY; t++) stepConcentration(s);
    expect(front[0]!.org).toBeLessThan(10_000);
    expect(front.reduce((m, u) => m + u.men, 0)).toBeLessThan(n * men0);
    expect(rear.every((u) => u.org === 10_000)).toBe(true);
  });

  it('a force within the limit is not punished', () => {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    const u = place(s, 'UA', 'MEK22', p); // 5 battalions, under 1.5 × 12
    for (let t = 0; t < ONE_DAY; t++) stepConcentration(s);
    expect(u.org).toBe(10_000);
  });
});

// ---------------------------------------------------------------------------

describe('battle plans', () => {
  function planSetup() {
    const s = arena();
    clearSkies(s);
    const { p, q } = plainsPair();
    hold(s, 'RU', [q]);
    const land = s.provinces[p]!.neighbors.filter((n) => !n.river && n.id !== q && s.provinces[n.id]!.owner === 'UA').map((n) => n.id);
    const front = [land[0]!, p, land[1]!];
    const units = [0, 1, 2].map(() => place(s, 'UA', 'TER', p));
    enqueueOrder(s, 'UA', { type: 'setPlan', planId: 'plan_1', unitIds: units.map((u) => u.id), front, arrow: [q] });
    return { s, p, q, front, units };
  }

  it('formations spread out along the front line and dig in', () => {
    const { s, front, units } = planSetup();
    for (let t = 0; t < 6 * ONE_DAY; t++) step(s);
    expect(units.map((u) => s.units[u.id]!.province)).toEqual(front);
    expect(units.every((u) => s.units[u.id]!.dug)).toBe(true);
    expect(s.plans['plan_1']!.unitIds.length).toBe(3);
  });

  it('Utfør attacks along the arrow until it is taken', () => {
    const { s, q, units } = planSetup();
    for (let t = 0; t < 2 * ONE_DAY; t++) step(s);
    enqueueOrder(s, 'UA', { type: 'executePlan', planId: 'plan_1' });
    let taken = false;
    for (let t = 0; t < 10 * ONE_DAY && !taken; t++) {
      step(s);
      taken = s.provinces[q]!.owner === 'UA';
    }
    expect(taken).toBe(true);
    for (let t = 0; t < 2; t++) step(s);
    expect(s.plans['plan_1']!.executing).toBe(false);
    expect(s.eventLog.some((e) => e.key === 'event.planDone')).toBe(true);
    expect(units.some((u) => s.units[u.id]!.province === q || s.units[u.id]!.move?.target === q)).toBe(true);
  });

  it('a manual order takes a unit out of its plan; the enemy cannot run your plan', () => {
    const { s, p, units } = planSetup();
    step(s);
    enqueueOrder(s, 'UA', { type: 'move', unitIds: [units[0]!.id], target: p });
    enqueueOrder(s, 'RU', { type: 'executePlan', planId: 'plan_1' });
    enqueueOrder(s, 'RU', { type: 'deletePlan', planId: 'plan_1' });
    step(s);
    expect(s.units[units[0]!.id]!.plan).toBeNull();
    expect(s.plans['plan_1']!.unitIds).not.toContain(units[0]!.id);
    expect(s.plans['plan_1']!.executing).toBe(false);
    enqueueOrder(s, 'UA', { type: 'deletePlan', planId: 'plan_1' });
    step(s);
    expect(s.plans['plan_1']).toBeUndefined();
    expect(units.every((u) => s.units[u.id]!.plan === null)).toBe(true);
  });
});
