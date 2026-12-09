// Phase 3b: battle phases, defence lines, combat events, anchors, placement, support fire,
// drones and wear (docs/kamp.md, section 11: Tester).

import { describe, expect, it } from 'vitest';
import { arena, city, hold, invasion, map, place } from '../helpers/arena';
import { allAnchors, anchorExists, anchorPos, middleFirst } from '../../src/sim/anchors';
import { layerControlFactor, linesFromTrenches, linesTakenAt, provinceLines } from '../../src/sim/battle';
import { packEvents, unpackEvents } from '../../src/sim/combatEvents';
import { enqueueOrder } from '../../src/sim/orders';
import { moveBattalion } from '../../src/sim/placement';
import { battleMeter } from '../../src/render/battleMeter';
import { deserializeState, serializeState, stateChecksum, SAVE_VERSION } from '../../src/sim/save';
import { createGameState } from '../../src/sim/state';
import { droneHitPct, inArtilleryRange } from '../../src/sim/support';
import { runTicks, step } from '../../src/sim/tick';
import { droneConcealment, forestHidesFromDrones, wearSpeedFactor, wornTerrainDefense } from '../../src/sim/wear';
import { legCentihours } from '../../src/sim/movement';
import { BALANCE } from '../../src/sim/balance';
import { ONE } from '../../src/sim/fixed';
import { planPlayback, MAX_PER_TICK, type PlaybackContext } from '../../src/render/playback';
import { BATTLE_PHASES, type AttackType, type CombatEvent, type GameState, type Unit } from '../../src/sim/types';

function plainsPair(): { target: string; from: string } {
  const terrain = new Map(map.provinces.map((p) => [p.id, p.terrain]));
  for (const p of map.provinces.filter((q) => q.oblast === 'poltava' && q.terrain === 'plains')) {
    const n = p.neighbors.find((x) => !x.river && terrain.get(x.id) === 'plains');
    if (n) return { target: p.id, from: n.id };
  }
  throw new Error('no plains pair');
}

interface Setup {
  s: GameState;
  target: string;
  from: string;
  att: Unit[];
}

function setup(seed: number, type: AttackType, trenches = 0, mines = 0): Setup {
  const s = arena(seed);
  const { target, from } = plainsPair();
  hold(s, 'UA', [from]);
  hold(s, 'RU', [target]);
  s.provinces[target]!.fortifications.trenches = trenches;
  s.provinces[target]!.fortifications.mines = mines;
  // Infiltration needs infantry (chapter 8, Krav).
  const main = type === 'infiltration' ? 'MOT22' : 'MEK22';
  // Fixed ids, so two runs with the same seed are the same game.
  const att = [place(s, 'UA', main, from, { id: 'ua_a1' }), place(s, 'UA', main, from, { id: 'ua_a2' }), place(s, 'UA', main, from, { id: 'ua_a3' }), place(s, 'UA', 'ART', from, { id: 'ua_a4' })];
  for (let i = 0; i < 3; i++) place(s, 'RU', 'BTGM', target, { id: `ru_d${i}` }).dug = true;
  enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: type });
  return { s, target, from, att };
}

/** Run until the province falls or the attack ends; collect every combat event. */
function runBattle(x: Setup, limitHours = 60 * 24): CombatEvent[] {
  const events: CombatEvent[] = [];
  for (let t = 0; t < limitHours; t++) {
    step(x.s);
    events.push(...x.s.combatEvents);
    if (x.s.provinces[x.target]!.owner === 'UA') break;
    if (t > 200 && !x.s.battles[x.target] && x.att.every((u) => !x.s.units[u.id]?.attack)) break;
  }
  return events;
}

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as Record<string, unknown>)) deepFreeze(v);
  }
  return o;
}

describe('defence lines and control', () => {
  it('counts lines from the trench level: 0 none, 1–2 one, 3–4 two, 5 three', () => {
    expect([0, 9_999, 10_000, 29_999, 30_000, 49_999, 50_000].map(linesFromTrenches)).toEqual([0, 0, 1, 1, 2, 2, 3]);
    expect(provinceLines({ terrain: 'urban', fortifications: { trenches: 0, mines: 0, obstacles: 0 } })).toBe(3);
  });

  it('control between 33 and 66 % gives linesTaken = 1, and so on', () => {
    expect([0, 32, 33, 50, 65, 66, 99, 100].map(linesTakenAt)).toEqual([0, 0, 1, 1, 1, 2, 2, 3]);
  });

  it('control is doubled in a layer without a defence line', () => {
    expect(layerControlFactor(10, 0)).toBe(2);
    expect(layerControlFactor(10, 1)).toBe(1);
    expect(layerControlFactor(40, 1)).toBe(2);
    expect(layerControlFactor(70, 2)).toBe(2);
    expect(layerControlFactor(70, 3)).toBe(1);
  });

  it('the battle follows the control percentage through the lines', () => {
    const x = setup(3, 'prepared', 50_000, 20_000);
    let sawOne = false;
    for (let t = 0; t < 40 * 24 && x.s.provinces[x.target]!.owner === 'RU'; t++) {
      step(x.s);
      const b = x.s.battles[x.target];
      const c = x.s.provinces[x.target]!.controlPct;
      if (b && c >= 33 && c < 66) {
        expect(b.linesTaken).toBe(1);
        sawOne = true;
      }
    }
    expect(sawOne).toBe(true);
    const ended = x.s.endedBattles.find((b) => b.province === x.target)!;
    expect(ended.log.filter((e) => e.type === 'line_lost').length).toBeGreaterThanOrEqual(2);
  });

  it('a line stays a line when the trenches are worn down during the battle', () => {
    const x = setup(3, 'prepared', 50_000, 20_000);
    let t = 0;
    while (!x.s.battles[x.target] && t++ < 20 * 24) step(x.s);
    expect(x.s.battles[x.target]!.lines).toBe(3);
    // Preparatory fire has worn the trenches below level 5.
    x.s.provinces[x.target]!.fortifications.trenches = 40_000;
    for (let h = 0; h < 6; h++) step(x.s);
    expect(x.s.battles[x.target]!.lines).toBe(3);
  });
});

describe('battle phases', () => {
  it('every battle goes through the phases in order', () => {
    for (const type of ['mechanized', 'infiltration', 'prepared'] as const) {
      const x = setup(1, type);
      runBattle(x);
      const b = x.s.endedBattles.find((e) => e.province === x.target)!;
      expect(b).toBeDefined();
      const idx = b.timeline.map((p) => BATTLE_PHASES.indexOf(p.phase));
      for (let i = 1; i < idx.length; i++) expect(idx[i]!).toBeGreaterThan(idx[i - 1]!);
      for (let i = 1; i < b.timeline.length; i++) expect(b.timeline[i]!.tick).toBeGreaterThanOrEqual(b.timeline[i - 1]!.tick);
      expect(b.timeline[0]!.phase).toBe('buildup');
      expect(b.timeline[b.timeline.length - 1]!.phase).toBe('decision');
      if (type === 'infiltration') expect(b.timeline.some((p) => p.phase === 'preparation')).toBe(false);
      else expect(b.timeline.some((p) => p.phase === 'preparation')).toBe(true);
    }
  });

  it('phase lengths follow balance.json; a prepared breakthrough plans 7 days first', () => {
    const x = setup(2, 'prepared');
    runBattle(x);
    const b = x.s.endedBattles.find((e) => e.province === x.target)!;
    const at = (p: string) => b.timeline.find((e) => e.phase === p)!.tick;
    const h = BALANCE.battle;
    expect(at('buildup')).toBe(BALANCE.combat.preparedHours);
    expect(at('preparation') - at('buildup')).toBe(h.buildupHours.prepared);
    expect(at('approach') - at('preparation')).toBe(h.preparationHours.prepared);
    expect(at('assault') - at('approach')).toBe(h.approachHours.prepared);
  });

  it('an attack that stops in the approach never reaches the assault', () => {
    // Worn-out attackers against dug-in defenders behind dense minefields.
    const s = arena(4);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    s.provinces[target]!.fortifications.trenches = 30_000;
    s.provinces[target]!.fortifications.mines = 50_000;
    const att = [place(s, 'UA', 'MEK22', from)];
    att[0]!.org = 1_400;
    for (let i = 0; i < 4; i++) place(s, 'RU', 'BTGM', target).dug = true;
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
    runTicks(s, 48);
    const b = s.endedBattles.find((e) => e.province === target)!;
    expect(b).toBeDefined();
    expect(b.outcome).toBe('approachFailed');
    expect(b.timeline.some((p) => p.phase === 'assault')).toBe(false);
    expect(b.timeline.some((p) => p.phase === 'approach')).toBe(true);
    expect(s.provinces[target]!.controlPct).toBe(0);
  });

  it('an attack into an empty province goes straight to the assault', () => {
    const s = arena(1);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    const u = place(s, 'UA', 'MEK22', from);
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: [u.id], target, attackType: 'mechanized' });
    step(s);
    expect(s.battles[target]!.phase).toBe('assault');
  });

  it('a spotted buildup gives the defender +10 % defence', () => {
    const y = setup(5, 'mechanized');
    const z = setup(5, 'mechanized');
    step(y.s);
    step(z.s);
    y.s.battles[y.target]!.detected = true;
    step(y.s);
    step(z.s);
    const by = y.s.battles[y.target]!;
    const bz = z.s.battles[z.target]!;
    expect(by.phase).toBe('buildup');
    expect(by.modifiers.find((m) => m.key === 'mod.detected')!.value).toBe(1000);
    // Unless the defender spotted it in the other run too, the ratio is lower.
    if (!bz.detected) expect(by.ratio).toBeLessThan(bz.ratio);
  });
});

describe('combat events', () => {
  it('the same seed gives the same events and the same result, whether or not anyone plays them back', () => {
    const a = setup(7, 'mechanized');
    const b = setup(7, 'mechanized');
    const ea = runBattle(a);
    // The second run packs and unpacks every tick's events as the worker does and plans the
    // playback for them, at full effects.
    const eb: CombatEvent[] = [];
    for (let t = 0; t < 60 * 24; t++) {
      step(b.s);
      const round = unpackEvents(packEvents(b.s.combatEvents));
      planPlayback(round, playbackCtx(1));
      eb.push(...round);
      if (b.s.provinces[b.target]!.owner === 'UA') break;
      if (t > 200 && !b.s.battles[b.target] && b.att.every((u) => !b.s.units[u.id]?.attack)) break;
    }
    expect(ea.length).toBeGreaterThan(50);
    expect(eb).toEqual(ea);
    expect(stateChecksum(b.s)).toBe(stateChecksum(a.s));
  });

  it('events have ids in order, a minute 0–59 and a type from the table', () => {
    const x = setup(9, 'mechanized');
    const ev = runBattle(x);
    for (let i = 1; i < ev.length; i++) expect(ev[i]!.id).toBeGreaterThan(ev[i - 1]!.id);
    for (const e of ev) {
      expect(e.subTick).toBeGreaterThanOrEqual(0);
      expect(e.subTick).toBeLessThan(60);
      if (e.anchor) expect(anchorExists(e.province, e.anchor)).toBe(true);
    }
    const types = new Set(ev.map((e) => e.type));
    for (const t of ['arty_fire', 'arty_impact', 'direct_fire', 'phase', 'position_taken'] as const) expect(types.has(t)).toBe(true);
  });

  it('packs into a typed array and back', () => {
    const x = setup(10, 'mechanized');
    runTicks(x.s, 20);
    const ev = x.s.combatEvents;
    expect(ev.length).toBeGreaterThan(0);
    const p = packEvents(ev);
    expect(p.ints).toBeInstanceOf(Int32Array);
    expect(unpackEvents(p)).toEqual(ev);
  });
});

function playbackCtx(speed: number): PlaybackContext {
  return {
    speed,
    tickMs: 1000 / speed,
    start: 0,
    firstTick: 0,
    view: [-1e9, -1e9, 1e9, 1e9],
    unitsPerKm: 10,
    position: (p) => map.provinces.find((q) => q.id === p)?.center,
    unitPosition: () => [0, 0],
    sideOf: () => 2,
  };
}

describe('playback', () => {
  it('cannot change the game state: it runs against a frozen state', () => {
    const x = setup(11, 'mechanized');
    runTicks(x.s, 30);
    const frozen = deepFreeze(deserializeState(serializeState(x.s)));
    const sum = stateChecksum(frozen);
    for (const speed of [1, 3, 5]) {
      const fx = planPlayback(frozen.combatEvents, { ...playbackCtx(speed), firstTick: frozen.tick - 1 });
      expect(Array.isArray(fx)).toBe(true);
    }
    expect(stateChecksum(frozen)).toBe(sum);
  });

  it('merges at speed 3, shows only pulses and important events at 4–5, and drops events out of view', () => {
    const x = setup(12, 'mechanized');
    const ev = runBattle(x).filter((e) => e.tick < 60);
    const slow = planPlayback(ev, playbackCtx(1));
    const merged = planPlayback(ev, playbackCtx(3));
    const fast = planPlayback(ev, playbackCtx(5));
    expect(merged.length).toBeLessThanOrEqual(slow.length);
    expect(fast.length).toBeLessThan(merged.length);
    expect(fast.every((f) => ['pulse', 'ring', 'icon'].includes(f.kind))).toBe(true);
    const none = planPlayback(ev, { ...playbackCtx(1), view: [0, 0, 1, 1] });
    expect(none).toHaveLength(0);
  });

  it('plays at most 400 events per tick', () => {
    const one: CombatEvent = { id: 1, tick: 5, subTick: 0, battle: 'x', type: 'arty_impact', source: null, target: null, province: map.provinces[0]!.id, anchor: null, magnitude: 1 };
    const many = Array.from({ length: 1500 }, (_, i) => ({ ...one, id: i + 1 }));
    const fx = planPlayback(many, playbackCtx(1));
    // Each impact makes two effects (crater flash and smoke).
    expect(fx.length).toBeLessThanOrEqual(MAX_PER_TICK * 2);
  });

  it('uses the event id as its seed: the same event looks the same every time', () => {
    const e: CombatEvent = { id: 42, tick: 0, subTick: 30, battle: null, type: 'arty_impact', source: null, target: null, province: map.provinces[0]!.id, anchor: null, magnitude: 2 };
    expect(planPlayback([e], playbackCtx(1))).toEqual(planPlayback([e], playbackCtx(1)));
    expect(planPlayback([e], playbackCtx(1))[0]!.x).not.toBe(planPlayback([{ ...e, id: 43 }], playbackCtx(1))[0]!.x);
  });
});

describe('anchors', () => {
  it('every province in map.json has front places towards each neighbour, as many as its front width', () => {
    for (const p of map.provinces) {
      expect(p.anchors).toBeDefined();
      for (const n of p.neighbors) expect(p.anchors!.front[n.id]).toHaveLength(BALANCE.combat.frontWidth[p.terrain]);
      expect(p.anchors!.rear.length).toBeGreaterThanOrEqual(3);
      expect(p.anchors!.rear.length).toBeLessThanOrEqual(6);
      expect(p.anchors!.artillery.length).toBeGreaterThanOrEqual(1);
      expect(p.anchors!.towns[0]!.name).toBe(p.name);
    }
  });

  it('front places lie nearer the neighbour than the province centre does', () => {
    let nearer = 0;
    let total = 0;
    const byId = new Map(map.provinces.map((p) => [p.id, p]));
    for (const p of map.provinces.slice(0, 400))
      for (const n of p.neighbors) {
        const q = byId.get(n.id)!;
        const f = p.anchors!.front[n.id]!;
        const mid = f[f.length >> 1]!;
        const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!);
        total++;
        if (d(mid, q.center) < d(p.center, q.center)) nearer++;
      }
    expect(nearer / total).toBeGreaterThan(0.9);
  });

  it('forest provinces facing open ground have forest edges; ids resolve to positions', () => {
    const forest = map.provinces.find((p) => p.terrain === 'forest' && p.anchors!.strongpoints.length)!;
    expect(forest.anchors!.strongpoints[0]!.kind).toBe('forest_edge');
    arena();
    const ids = allAnchors(forest.id);
    expect(ids).toContain('s:0');
    expect(anchorPos(forest.id, 's:0')).toEqual([forest.anchors!.strongpoints[0]!.x, forest.anchors!.strongpoints[0]!.y]);
    expect(anchorPos(forest.id, 'f:nobody:0')).toBeUndefined();
    expect(middleFirst(5)).toEqual([2, 1, 3, 0, 4]);
    expect(middleFirst(4)).toEqual([1, 0, 2, 3]);
  });
});

describe('battalions on anchors', () => {
  it('battalions stand only on anchors that exist in their province', () => {
    const s = createGameState(map.provinces, invasion, { seed: 3, playerSide: 'UA' }, map.bridges);
    s.paused = false;
    for (let t = 0; t < 72; t++) {
      step(s);
      if (t % 12) continue;
      for (const u of Object.values(s.units)) {
        if (u.posture === 'march') {
          expect(u.slots).toHaveLength(0);
          continue;
        }
        expect(u.slotsProvince).toBe(u.province);
        expect(u.slots.length).toBeGreaterThan(0);
        for (const sl of u.slots) expect(anchorExists(u.province, sl.anchor)).toBe(true);
      }
    }
  });

  it('postures follow the orders: attack on the front places towards the target, reserve in the rear', () => {
    const x = setup(13, 'prepared');
    step(x.s);
    const mech = x.att[0]!;
    expect(mech.posture).toBe('attack');
    expect(mech.slots.filter((sl) => sl.anchor.startsWith(`f:${x.target}:`)).length).toBeGreaterThan(0);
    const art = x.att[3]!;
    expect(art.slots.every((sl) => sl.anchor.startsWith('a:'))).toBe(true);
    const r = place(x.s, 'UA', 'MEK22', x.from);
    r.stance = 'reserve';
    step(x.s);
    expect(r.posture).toBe('reserve');
    expect(r.slots.every((sl) => sl.anchor.startsWith('r:'))).toBe(true);
    // Defence in depth: half on the front places, half behind.
    const s = arena(13);
    hold(s, 'UA', [x.from]);
    hold(s, 'RU', [x.target]);
    const d = place(s, 'UA', 'MEK22', x.from);
    const l = place(s, 'UA', 'MEK22', x.from);
    d.stance = 'depth';
    step(s);
    expect(d.posture).toBe('depth');
    expect(l.posture).toBe('defend_line');
    expect(d.slots.filter((sl) => sl.anchor.startsWith('f:')).length).toBe(3);
    expect(l.slots.filter((sl) => sl.anchor.startsWith('f:')).length).toBe(5);
  });

  it('the player can move a battalion to another anchor in the same province, and only there', () => {
    const s = arena(1);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    const u = place(s, 'UA', 'MEK22', from);
    step(s);
    enqueueOrder(s, 'UA', { type: 'moveBattalion', unitId: u.id, battalion: 2, anchor: 'r:1' });
    step(s);
    expect(u.slots[2]).toEqual({ anchor: 'r:1', manual: true });
    step(s);
    expect(u.slots[2]!.anchor).toBe('r:1');
    expect(moveBattalion(s, u, 0, 'r:99')).toBe(false);
    expect(moveBattalion(s, u, 9, 'r:0')).toBe(false);
    // A new posture clears the player's placement.
    u.stance = 'reserve';
    step(s);
    expect(u.slots[2]!.manual).toBe(false);
  });

  it('a battalion on a strongpoint gives its formation the strongpoint bonus', () => {
    // A forest province with a forest edge facing an open neighbour.
    const forest = map.provinces.find((p) => p.terrain === 'forest' && p.anchors!.strongpoints.length && p.neighbors.some((n) => !n.river))!;
    const from = forest.neighbors.find((n) => !n.river)!.id;
    const run = (onStrongpoint: boolean) => {
      const s = arena(2);
      hold(s, 'UA', [from]);
      hold(s, 'RU', [forest.id]);
      const d = place(s, 'RU', 'BTGM', forest.id, { id: 'ru_def' });
      const a = place(s, 'UA', 'MEK22', from, { id: 'ua_att' });
      step(s);
      if (onStrongpoint) expect(moveBattalion(s, d, 0, 's:0')).toBe(true);
      enqueueOrder(s, 'UA', { type: 'attack', unitIds: [a.id], target: forest.id, attackType: 'mechanized' });
      step(s);
      return s.battles[forest.id]!;
    };
    const plain = run(false);
    const strong = run(true);
    expect(strong.modifiers.find((m) => m.key === 'mod.strongpoint')!.value).toBe(1000);
    expect(strong.ratio).toBeLessThan(plain.ratio);
  });
});

describe('support fire and drones', () => {
  it('artillery with the support mission fires into a battle within range', () => {
    const run = (withSupport: boolean) => {
      const x = setup(14, 'mechanized');
      if (withSupport) place(x.s, 'UA', 'ART', x.from, { id: 'ua_support' });
      runTicks(x.s, 20);
      return x.s.battles[x.target] ?? x.s.endedBattles.find((b) => b.province === x.target)!;
    };
    const without = run(false);
    const withArt = run(true);
    expect(withArt.supportFire.some((f) => f.unit === 'ua_support' && f.kind === 'artillery')).toBe(true);
    expect(without.supportFire).toHaveLength(0);
    expect(withArt.ratio).toBeGreaterThan(without.ratio);
  });

  it('artillery range is measured centre to centre', () => {
    const s = arena();
    const { target, from } = plainsPair();
    expect(inArtilleryRange(s, from, target)).toBe(true);
    expect(inArtilleryRange(s, city('lviv'), city('kharkiv'))).toBe(false);
  });

  it('counter-battery fire hunts artillery that has just fired', () => {
    const x = setup(15, 'mechanized');
    // A Russian artillery battalion hunting from the province under attack.
    const ruArt = place(x.s, 'RU', 'BTGM', x.target, { id: 'ru_art' });
    ruArt.type = 'artillery';
    ruArt.mission = 'counterbattery';
    const hits: CombatEvent[] = [];
    for (let t = 0; t < 30; t++) {
      step(x.s);
      hits.push(...x.s.combatEvents.filter((e) => e.type === 'counterbattery'));
    }
    expect(x.att[3]!.firedAt).toBeGreaterThan(0);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((e) => e.target === x.att[3]!.id && e.source === 'ru_art')).toBe(true);
  });

  it('drone sorties fly in battles and are counted', () => {
    const x = setup(16, 'mechanized');
    runBattle(x);
    const b = x.s.endedBattles.find((e) => e.province === x.target)!;
    expect(b.sorties.UA + b.sorties.RU).toBeGreaterThan(0);
    expect(b.droneHits.UA + b.droneHits.RU).toBeLessThanOrEqual(b.sorties.UA + b.sorties.RU);
  });

  it('EW, forest in leaf and smoke lower the hit chance', () => {
    const open = { terrain: 'plains' as const, wear: 0 };
    const forest = { terrain: 'forest' as const, wear: 0 };
    const base = droneHitPct('UA', open, true, false);
    expect(droneHitPct('RU', open, true, false)).toBeLessThan(base); // Russia has more EW
    expect(droneHitPct('UA', forest, true, false)).toBeLessThan(base);
    expect(droneHitPct('UA', forest, false, false)).toBe(base);
    expect(droneHitPct('UA', open, true, true)).toBeLessThan(base);
  });
});

describe('wear', () => {
  it('wear above 50 removes drone cover in forest', () => {
    expect(forestHidesFromDrones('forest', 4_999)).toBe(true);
    expect(forestHidesFromDrones('forest', 5_000)).toBe(false);
    const k = BALANCE.droneZone.concentration;
    expect(droneConcealment('forest', 1_000, true)).toBe(k.foliageForest);
    expect(droneConcealment('forest', 6_000, true)).toBe(k.concealment.plains);
    expect(droneHitPct('UA', { terrain: 'forest', wear: 6_000 }, true, false)).toBe(droneHitPct('UA', { terrain: 'plains', wear: 0 }, true, false));
  });

  it('from 20 the forest belts give half their defence bonus; from 80 everyone is 20 % slower', () => {
    const full = BALANCE.combat.terrainDefense.forest;
    expect(wornTerrainDefense('forest', 1_999)).toBe(full);
    expect(wornTerrainDefense('forest', 2_000)).toBe(ONE + (full - ONE) / 2);
    expect(wornTerrainDefense('urban', 9_000)).toBe(BALANCE.combat.terrainDefense.urban);
    expect(wearSpeedFactor(7_999)).toBe(ONE);
    expect(wearSpeedFactor(8_000)).toBe(8_000);
    const a = map.provinces[0]!;
    const b = map.provinces.find((p) => p.id === a.neighbors[0]!.id)!;
    const fresh = legCentihours(a, b, 60, 'normal', undefined);
    const worn = legCentihours({ ...a, wear: 9_000 }, { ...b, wear: 9_000 }, 60, 'normal', undefined);
    expect(worn).toBeGreaterThan(fresh);
  });

  it('rises with fighting and artillery', () => {
    const x = setup(17, 'mechanized', 50_000, 0);
    runBattle(x, 5 * 24);
    expect(x.s.provinces[x.target]!.wear).toBeGreaterThan(0);
  });
});

describe('saves', () => {
  it('loads a version 3 save: battles continue in the assault', () => {
    const x = setup(18, 'mechanized');
    runTicks(x.s, 20);
    const raw = JSON.parse(serializeState(x.s)) as Record<string, unknown>;
    // Strip what version 4 added.
    raw['saveVersion'] = 3;
    for (const k of ['nextBattleId', 'endedBattles', 'combatEvents', 'nextCombatEventId']) delete raw[k];
    for (const p of Object.values(raw['provinces'] as Record<string, Record<string, unknown>>)) delete p['wear'];
    for (const u of Object.values(raw['units'] as Record<string, Record<string, unknown>>)) for (const k of ['mission', 'firedAt', 'stance', 'posture', 'slots', 'slotsProvince']) delete u[k];
    for (const b of Object.values(raw['battles'] as Record<string, Record<string, unknown>>)) for (const k of ['id', 'phase', 'phaseStartTick', 'timeline', 'lines', 'linesTaken', 'detected', 'outcome', 'history', 'log', 'supportFire', 'sorties', 'droneHits', 'reserves', 'attackType']) delete b[k];
    const s = deserializeState(JSON.stringify(raw));
    expect(s.saveVersion).toBe(SAVE_VERSION);
    expect(s.battles[x.target]!.phase).toBe('assault');
    runTicks(s, 10);
    expect(Object.values(s.units).every((u) => Array.isArray(u.slots))).toBe(true);
  });

  it('loads a version 4 save: battle samples get the control percentage', () => {
    const x = setup(19, 'mechanized');
    runTicks(x.s, 20);
    const raw = JSON.parse(serializeState(x.s)) as Record<string, unknown>;
    raw['saveVersion'] = 4;
    for (const b of Object.values(raw['battles'] as Record<string, { history: Record<string, unknown>[] }>)) for (const h of b.history) delete h['control'];
    const s = deserializeState(JSON.stringify(raw));
    expect(s.saveVersion).toBe(SAVE_VERSION);
    const b = s.battles[x.target]!;
    expect(b.history.length).toBeGreaterThan(0);
    expect(b.history.every((h) => h.control === s.provinces[x.target]!.controlPct)).toBe(true);
    runTicks(s, 5);
    expect(s.battles[x.target]?.history.at(-1)?.control ?? s.provinces[x.target]!.controlPct).toBeGreaterThanOrEqual(0);
  });

  it('records the control percentage in every battle sample', () => {
    const x = setup(20, 'mechanized', 50_000, 0);
    runTicks(x.s, 30);
    const b = x.s.battles[x.target] ?? x.s.endedBattles.at(-1)!;
    expect(b.history.length).toBeGreaterThan(0);
    for (let i = 1; i < b.history.length; i++) expect(b.history[i]!.control).toBeGreaterThanOrEqual(b.history[i - 1]!.control);
  });
});

describe('battle meter on a simulated battle (docs/kamp.md, section 14)', () => {
  it('is green for the side that wins and red for the side that loses, and reads only', () => {
    const x = setup(21, 'mechanized');
    runTicks(x.s, 18);
    const b = x.s.battles[x.target] ?? x.s.endedBattles.at(-1)!;
    const before = stateChecksum(x.s);
    const ua = battleMeter(b, 'UA', () => true);
    const ru = battleMeter(b, 'RU', () => true);
    expect(stateChecksum(x.s)).toBe(before);
    expect(ua.value).toBeGreaterThan(55);
    expect(ru.value).toBeLessThan(45);
  });
});
