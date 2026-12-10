// Levels 4 and 5 (docs/kamp.md, sections 14 and 28): the figures come from the battalions'
// men and equipment, losses are shown exactly as the simulation gives them, and the view never
// touches the game state.

import { describe, expect, it } from 'vitest';
import { alive, Choreography, type ChoreoEnv } from '../../src/render/close/choreography';
import { battalionVehicles } from '../../src/render/close/kit';
import type { CombatEvent } from '../../src/sim/types';
import type { BattleView, UnitView } from '../../src/worker/protocol';

const env: ChoreoEnv = {
  anchor: (p, a) => {
    const base = p === 'A' ? [0, 0] : [0, 1500];
    const k = a ? Number(a.split(':').pop()) : 0;
    return [base[0]! + k * 700, base[1]!];
  },
  center: (p) => (p === 'A' ? [0, -500] : [0, 2000]),
};

function unit(over: Partial<UnitView> = {}): UnitView {
  return {
    id: 'u1',
    intel: 'identified',
    side: 'UA',
    name: { kind: 'number', number: 1 } as unknown as UnitView['name'],
    template: 'MEK22',
    type: 'mech',
    symbol: 'mech',
    echelon: 'brigade',
    men: 500,
    menFull: 500,
    manning: 100,
    equipmentFill: 100,
    org: 100,
    sector: 's',
    commander: null,
    province: 'A',
    legTo: null,
    legProgress: 0,
    returning: false,
    path: [],
    target: null,
    etaHours: 0,
    fatigue: 0,
    morale: 100,
    dug: false,
    readyIn: 0,
    attackTarget: null,
    attackType: null,
    prepareIn: 0,
    plan: null,
    inBattle: false,
    posture: 'normal' as UnitView['posture'],
    stance: 'line' as UnitView['stance'],
    battalions: 1,
    mission: 'support' as UnitView['mission'],
    slots: ['f:B:0'],
    manual: [false],
    ...over,
  };
}

const VIEW = { x: 0, y: 0, r: 2000 };
const CAPS = { soldiers: 100_000, vehicles: 10_000, effects: 100_000 };
const inView = () => true;

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object') {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

function run(c: Choreography, from: number, ms: number, gameMin = 0) {
  for (let t = from; t <= from + ms; t += 100) c.update(t, gameMin, inView, CAPS);
}

describe('figures on level 5', () => {
  it('shows soldiers in proportion to the men: a battalion at 60 % has 60 % of the figures', () => {
    const full = new Choreography(env);
    full.sync([unit({ men: 500 })], [], VIEW, 0, CAPS);
    const weak = new Choreography(env);
    weak.sync([unit({ men: 300 })], [], VIEW, 0, CAPS);
    expect(full.soldiers.length).toBe(500);
    expect(weak.soldiers.length).toBe(300);
  });

  it('shows only vehicles the battalion has, times its equipment fill', () => {
    const c = new Choreography(env);
    const u = unit({ type: 'infantry', symbol: 'motorized', equipmentFill: 50 });
    c.sync([u], [], VIEW, 0, CAPS);
    expect(c.vehicles.some((v) => v.cls === 'mbt')).toBe(false);
    const want = battalionVehicles(u).reduce((n, x) => n + x.n, 0);
    expect(c.vehicles.length).toBe(want);
    for (const { cls, n } of battalionVehicles(u)) expect(c.vehicles.filter((v) => v.cls === cls).length).toBe(n);
    const tanks = new Choreography(env);
    tanks.sync([unit({ type: 'tank', symbol: 'tank' })], [], VIEW, 0, CAPS);
    expect(tanks.vehicles.filter((v) => v.cls === 'mbt').length).toBe(31);
  });

  it('keeps the soldier cap of the graphics level by scaling every battalion alike', () => {
    const c = new Choreography(env);
    c.sync([unit({ men: 800 }), unit({ id: 'u2', men: 400, slots: ['f:B:1'] })], [], VIEW, 0, { ...CAPS, soldiers: 600 });
    expect(c.soldiers.length).toBe(600);
    const a = c.soldiers.filter((s) => s.unit === 'u1').length;
    const b = c.soldiers.filter((s) => s.unit === 'u2').length;
    expect(a).toBe(2 * b);
  });

  it('places the same figures in the same places for the same inputs', () => {
    const a = new Choreography(env, 7);
    const b = new Choreography(env, 7);
    a.sync([unit()], [], VIEW, 0, CAPS);
    b.sync([unit()], [], VIEW, 0, CAPS);
    expect(a.soldiers.map((s) => [s.x, s.y])).toEqual(b.soldiers.map((s) => [s.x, s.y]));
  });

  it('shows exactly the losses the simulation gave, a quarter killed and two thirds wounded', () => {
    const c = new Choreography(env);
    c.sync([unit({ men: 500 })], [], VIEW, 0, CAPS);
    const ev: CombatEvent = { id: 1, tick: 1, subTick: 10, battle: 'B', type: 'infantry_losses', source: null, target: 'u1', province: 'A', anchor: 'f:B:0', magnitude: 40 };
    c.sync([unit({ men: 460 })], [], VIEW, 1000, CAPS, 1000);
    c.play([ev], 1000, 1000);
    run(c, 1000, 4000);
    const all = c.soldiers;
    const living = all.filter(alive).length;
    expect(living).toBe(460);
    const fallen = c.fallen().length;
    expect(fallen).toBe(10);
    // Wounded are still in the scene (lying, dragged or on the way back) unless already evacuated.
    expect(all.filter((s) => s.state === 'wounded' || s.state === 'evac').length).toBeGreaterThan(0);
  });

  it('shows lost men even without an event, after the tick has played', () => {
    const c = new Choreography(env);
    c.sync([unit({ men: 500 })], [], VIEW, 0, CAPS);
    c.sync([unit({ men: 490 })], [], VIEW, 1000, CAPS, 1000);
    run(c, 1000, 3000);
    expect(c.soldiers.filter(alive).length).toBe(490);
  });

  it('wrecks vehicles when the equipment falls, combat vehicles first', () => {
    const c = new Choreography(env);
    c.sync([unit({ type: 'tank', symbol: 'tank' })], [], VIEW, 0, CAPS);
    const before = c.vehicles.length;
    const u = unit({ type: 'tank', symbol: 'tank', equipmentFill: 90 });
    c.sync([u], [], VIEW, 1000, CAPS, 1000);
    c.play([{ id: 2, tick: 1, subTick: 0, battle: 'B', type: 'vehicle_destroyed', source: null, target: 'u1', province: 'A', anchor: 'f:B:0', magnitude: 1, equipment: 'tank' }], 1000, 1000);
    run(c, 1000, 3000);
    const wrecks = c.vehicles.filter((v) => v.state === 'wreck');
    const want = battalionVehicles(u).reduce((n, x) => n + x.n, 0);
    expect(c.vehicles.length).toBe(before);
    expect(before - wrecks.length).toBe(want);
    expect(wrecks.every((v) => v.cls === 'mbt' || v.cls === 'ifv')).toBe(true);
  });

  it('never removes the fallen while the camera sees them, and keeps at most 200', () => {
    const c = new Choreography(env);
    c.sync([unit({ men: 2000 })], [], VIEW, 0, CAPS);
    c.sync([unit({ men: 800 })], [], VIEW, 1000, CAPS, 1000);
    run(c, 1000, 4000, 0);
    // All in view: none removed, even over the cap.
    expect(c.fallen().length).toBe(300);
    // Out of view for less than 10 game minutes: only the cap applies (oldest first).
    for (let t = 6000; t < 7000; t += 100) c.update(t, 5, () => false, CAPS);
    expect(c.fallen().length).toBe(200);
    for (let t = 7000; t < 8000; t += 100) c.update(t, 16, () => false, CAPS);
    expect(c.fallen().length).toBe(0);
  });

  it('follows the settings: blood off shows no blood, simplified shows no fallen but the same numbers', () => {
    const mk = (blood: boolean, casualties: 'full' | 'simplified') => {
      const c = new Choreography(env, 1, { blood, casualties });
      c.sync([unit({ men: 500 })], [], VIEW, 0, CAPS);
      c.sync([unit({ men: 420 })], [], VIEW, 1000, CAPS, 1000);
      run(c, 1000, 3000);
      return c;
    };
    const off = mk(false, 'full');
    expect(off.effects.some((e) => e.kind === 'blood')).toBe(false);
    expect(off.soldiers.some((s) => s.blood)).toBe(false);
    const on = mk(true, 'full');
    expect(on.effects.some((e) => e.kind === 'blood')).toBe(true);
    const simple = mk(true, 'simplified');
    expect(simple.soldiers.filter(alive).length).toBe(on.soldiers.filter(alive).length);
    expect(simple.fallen().filter((s) => simple.visible(s)).length).toBe(0);
    expect(on.fallen().filter((s) => on.visible(s)).length).toBeGreaterThan(0);
  });

  it('only reads the snapshots it is given', () => {
    const units = deepFreeze([unit({ men: 450 })]);
    const battle = deepFreeze({ id: 1, province: 'B', attacker: 'UA', attackType: 'hasty', phase: 'assault', phaseHours: 2, timeline: [], lines: 3, linesTaken: 1, detected: true, outcome: null, endTick: null, history: [], log: [], supportFire: [], sorties: { UA: 0, RU: 0 }, droneHits: { UA: 0, RU: 0 }, reserves: { attacker: [], defender: [] }, ratio: 20_000, controlPct: 40, hours: 10, attackers: ['u1'], defenders: [], widthAttacker: 1, widthDefender: 1 } as unknown as BattleView);
    const c = new Choreography(env);
    expect(() => {
      c.sync(units, [battle], VIEW, 0, CAPS);
      c.play(deepFreeze([{ id: 3, tick: 1, subTick: 5, battle: 'B', type: 'direct_fire', source: 'u1', target: null, province: 'A', anchor: null, magnitude: 1 } as CombatEvent]), 0, 1000);
      run(c, 0, 2000);
    }).not.toThrow();
    // Attackers move up towards the enemy during the assault.
    const avgY = c.soldiers.reduce((s, x) => s + x.y, 0) / c.soldiers.length;
    expect(avgY).toBeGreaterThan(0);
  });
});

describe('slice heights', () => {
  it('decodes the DEM image without loss, negative heights included', async () => {
    const { demFromRgba } = await import('../../src/render/close/terrain');
    const hs = [-32768, -1, 0, 1, 1234, 32767];
    const rgba: number[] = [];
    for (const h of hs) rgba.push((h + 32768) >> 8, (h + 32768) & 255, 0, 255);
    // n = 1 per call: the decoder reads n × n pixels.
    expect(hs.map((_, i) => demFromRgba(rgba.slice(i * 4, i * 4 + 4), 1)[0])).toEqual(hs);
  });
});

describe('field rows', () => {
  it('run along the longest edge of the field, as 0–255 for 0–180 degrees', async () => {
    const { rowAngleByte } = await import('../../src/render/close/terrain');
    // 400 m east–west by 100 m: rows run east–west (0).
    expect(rowAngleByte([0, 0, 400, 0, 400, 100, 0, 100])).toBe(0);
    // 100 m by 400 m north–south: 90 degrees, half way.
    expect(rowAngleByte([0, 0, 100, 0, 100, 400, 0, 400])).toBe(128);
    // A field turned 45 degrees, its long edge from (0,0) to (300,300).
    expect(rowAngleByte([0, 0, 300, 300, 250, 350, -50, 50])).toBe(64);
  });
});
