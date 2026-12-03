// Combat (phase 3): the formulas in Formler og startverdier (Kamp) with the numbers from the
// design documents, and the phase 3 gate on the real map: an attack over the Dnipro against
// dug-in defenders nearly always fails, a superior force on open ground wins, and a city battle
// takes weeks.
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../../src/sim/balance';
import {
  attackRequirementMet,
  attackerWidth,
  baseAttack,
  baseDefense,
  controlGain,
  expectedHitsX100,
  experienceFactor,
  fatigueFactor,
  frontWidth,
  moraleFactor,
  retreatTarget,
} from '../../src/sim/combat';
import { enqueueOrder } from '../../src/sim/orders';
import { runTicks, step } from '../../src/sim/tick';
import { deserializeState, serializeState, stateChecksum } from '../../src/sim/save';
import type { GameState, Unit } from '../../src/sim/types';
import { arena, city, hold, map, place } from '../helpers/arena';

describe('combat formulas', () => {
  it('hits: attack up to the defence hits with 10 %, above it with 40 %', () => {
    // 150 attack against 100 defence: 100 × 0.1 + 50 × 0.4 = 30 hits (×100 = 3 000).
    expect(expectedHitsX100(15_000, 10_000)).toBe(3_000);
    // Below the defence everything hits with 10 %.
    expect(expectedHitsX100(8_000, 10_000)).toBe(800);
    expect(BALANCE.combat.orgPerHit).toBe(5); // −0.05 organisation per hit
    expect(BALANCE.combat.strengthPerHit).toBe(15); // −0.015 % strength per hit
  });

  it('control: max(0, ratio − 1) × 2 points per tick, divided by 5 in a city', () => {
    expect(controlGain(20_000, false, 10_000)).toBe(200); // ratio 2: 2 points
    expect(controlGain(15_000, false, 10_000)).toBe(100);
    expect(controlGain(9_000, false, 10_000)).toBe(0); // no gain below 1
    expect(controlGain(20_000, true, 10_000)).toBe(40); // city: 0.4 points
    // Attack types: mechanized ×1.5, infiltration ×0.5 (chapter 8).
    expect(controlGain(20_000, false, BALANCE.combat.attackTypes.mechanized.control)).toBe(300);
    expect(controlGain(20_000, false, BALANCE.combat.attackTypes.infiltration.control)).toBe(100);
  });

  it('front width by terrain, +50 % per extra direction up to +100 %, half over a river', () => {
    const w = (t: 'plains' | 'forest' | 'mountain' | 'urban' | 'marsh') => frontWidth({ terrain: t });
    expect([w('plains'), w('forest'), w('mountain'), w('urban'), w('marsh')]).toEqual([12, 8, 6, 6, 4]);
    expect(attackerWidth({ terrain: 'plains' }, 2, false)).toBe(18);
    expect(attackerWidth({ terrain: 'plains' }, 3, false)).toBe(24);
    expect(attackerWidth({ terrain: 'plains' }, 5, false)).toBe(24);
    expect(attackerWidth({ terrain: 'plains' }, 1, true)).toBe(6);
  });

  it('experience, fatigue and morale factors', () => {
    expect(experienceFactor(0)).toBe(8_000);
    expect(experienceFactor(2)).toBe(10_000);
    expect(fatigueFactor(0)).toBe(10_000);
    expect(fatigueFactor(10_000)).toBe(5_000); // 1 − 100 / 200
    expect(fatigueFactor(5_000)).toBe(7_500);
    expect(moraleFactor(10_000)).toBe(10_000);
    expect(moraleFactor(0)).toBe(6_000);
  });

  it('attack follows hardness: soft attack against soft targets, hard attack against armour', () => {
    const s = arena();
    const u = place(s, 'UA', 'MEK22', city('poltava'), { manning: 100, fill: 100 });
    // Mech: soft 30, hard 14 per battalion, 5 battalions at full strength.
    expect(baseAttack(u, 0)).toBe(30 * 100 * 5);
    expect(baseAttack(u, 100)).toBe(14 * 100 * 5);
    expect(baseAttack(u, 50)).toBe((30 * 50 + 14 * 50) * 5);
    expect(baseDefense(u)).toBe(34 * 100 * 5);
    // Half the men and half the equipment: half the strength.
    const half = place(s, 'UA', 'MEK22', city('poltava'), { manning: 50, fill: 50 });
    expect(baseDefense(half)).toBe(34 * 100 * 5 * 0.5);
  });

  it('attack types need the right formations (chapter 8, Krav)', () => {
    const s = arena();
    const p = city('poltava');
    const mech = place(s, 'UA', 'MEK22', p);
    const ter = place(s, 'UA', 'TER', p);
    const art = place(s, 'UA', 'ART', p);
    expect(attackRequirementMet([ter], 'mechanized')).toBe(false);
    expect(attackRequirementMet([mech], 'mechanized')).toBe(true);
    expect(attackRequirementMet([ter], 'infiltration')).toBe(true);
    expect(attackRequirementMet([art, ter], 'prepared')).toBe(false); // no engineers
    expect(attackRequirementMet([art, mech], 'prepared')).toBe(true); // the brigade has an engineer battalion
  });
});

// ---------------------------------------------------------------------------
// Battles on the real map

/** A plains province in Poltava oblast with a plains neighbour across a land border. */
function plainsPair(): { target: string; from: string } {
  const terrain = new Map(map.provinces.map((p) => [p.id, p.terrain]));
  for (const p of map.provinces.filter((q) => q.oblast === 'poltava' && q.terrain === 'plains')) {
    const n = p.neighbors.find((x) => !x.river && terrain.get(x.id) === 'plains');
    if (n) return { target: p.id, from: n.id };
  }
  throw new Error('no plains pair');
}

interface Outcome {
  taken: boolean;
  days: number;
  s: GameState;
}

/** Run until the province falls or the attack is over. */
function fight(s: GameState, target: string, attackers: Unit[], limitDays = 120): Outcome {
  let t = 0;
  for (; t < limitDays * 24; t++) {
    step(s);
    if (s.provinces[target]!.owner !== s.provinces[target]!.owner) break;
    if (s.provinces[target]!.owner === attackers[0]!.side) return { taken: true, days: t / 24, s };
    if (t > 2 && !s.battles[target] && attackers.every((u) => !s.units[u.id]?.attack)) break;
  }
  return { taken: false, days: t / 24, s };
}

function dniproAttack(seed: number): Outcome {
  // Hrushivka (right bank) against Verkhnii Rohachyk (left bank) over the Kakhovka reservoir.
  const s = arena(seed);
  const [from, target] = ['UA1206009', 'UA6506005'];
  hold(s, 'UA', [from]);
  hold(s, 'RU', [target]);
  s.provinces[target]!.fortifications.trenches = 30_000;
  const att = [place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'ART', from)];
  for (let i = 0; i < 4; i++) place(s, 'RU', 'BTGM', target).dug = true;
  enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
  return fight(s, target, att);
}

function plainsAttack(seed: number, defenders = 3): Outcome {
  const s = arena(seed);
  const { target, from } = plainsPair();
  hold(s, 'UA', [from]);
  hold(s, 'RU', [target]);
  const att = [place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'ART', from)];
  for (let i = 0; i < defenders; i++) place(s, 'RU', 'BTGM', target);
  enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
  return fight(s, target, att);
}

function cityAttack(seed: number): Outcome {
  const s = arena(seed);
  const target = city('kharkiv');
  expect(s.provinces[target]!.terrain).toBe('urban');
  const from = s.provinces[target]!.neighbors.find((n) => !n.river)!.id;
  hold(s, 'UA', [from]);
  hold(s, 'RU', [target]);
  const att = [place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'ART', from)];
  for (let i = 0; i < 4; i++) place(s, 'RU', 'BTGM', target);
  enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
  return fight(s, target, att);
}

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

describe('phase 3 gate', () => {
  it('an attack over the Dnipro against dug-in defenders nearly always fails', () => {
    // Three mechanised brigades and an artillery brigade against four battalion groups in
    // level 3 trenches on the other bank.
    const results = SEEDS.map(dniproAttack);
    const failed = results.filter((r) => !r.taken).length;
    expect(failed).toBeGreaterThanOrEqual(9);
    for (const r of results.filter((x) => !x.taken)) {
      // The attackers ran out of organisation and gave up; the defenders still hold.
      expect(Object.values(r.s.units).filter((u) => u.side === 'RU')).toHaveLength(4);
      expect(r.s.provinces['UA6506005']!.controlPct).toBe(0);
    }
  });

  it('a superior force on open ground wins', () => {
    const results = SEEDS.map((seed) => plainsAttack(seed));
    expect(results.filter((r) => r.taken).length).toBeGreaterThanOrEqual(9);
    for (const r of results) expect(r.days).toBeLessThan(7);
  });

  it('an equal force on open ground does not take the province', () => {
    const s = arena(3);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    const att = [place(s, 'UA', 'MEK22', from)];
    for (let i = 0; i < 5; i++) place(s, 'RU', 'BTGM', target);
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
    expect(fight(s, target, att).taken).toBe(false);
  });

  it('a city battle takes weeks', () => {
    const results = SEEDS.map(cityAttack);
    expect(results.filter((r) => r.taken).length).toBeGreaterThanOrEqual(9);
    for (const r of results.filter((x) => x.taken)) {
      expect(r.days).toBeGreaterThanOrEqual(14);
      expect(r.days).toBeLessThan(90);
    }
    // The same force takes an open province within days.
    expect(plainsAttack(1).days).toBeLessThan(cityAttack(1).days / 5);
  });
});

describe('battles', () => {
  it('the defender who runs out of organisation retreats to a province it holds', () => {
    const s = arena(5);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    // Give the defenders somewhere to go.
    const back = s.provinces[target]!.neighbors.find((n) => n.id !== from && !n.river)!.id;
    hold(s, 'RU', [back]);
    const att = [place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from), place(s, 'UA', 'MEK22', from)];
    const d = place(s, 'RU', 'BTGM', target);
    expect(retreatTarget(s, d, target)).not.toBeNull();
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
    const r = fight(s, target, att);
    expect(r.taken).toBe(true);
    const u = s.units[d.id]!;
    expect(u).toBeDefined();
    expect(s.provinces[u.move ? u.move.target : u.province]!.owner).toBe('RU');
    // The winners move into the province they took.
    runTicks(s, 48);
    for (const a of att) expect(s.units[a.id]!.province).toBe(target);
    expect(s.eventLog.some((e) => e.key === 'event.provinceTaken')).toBe(true);
  });

  it('a defender with nowhere to go surrenders and its men become prisoners', () => {
    const r = plainsAttack(2);
    expect(r.taken).toBe(true);
    expect(Object.values(r.s.units).filter((u) => u.side === 'RU')).toHaveLength(0);
    expect(r.s.prisoners.UA).toBeGreaterThan(1000);
  });

  it('losses are split into killed, wounded and missing, and wounded come back after 30 days', () => {
    const r = cityAttack(4);
    const c = r.s.casualties.UA;
    const total = c.killed + c.wounded + c.missing;
    expect(total).toBeGreaterThan(0);
    // About a quarter killed, two thirds wounded, the rest missing (docs/kamp.md).
    expect(c.killed / total).toBeGreaterThan(0.2);
    expect(c.killed / total).toBeLessThan(0.3);
    expect(c.wounded / total).toBeGreaterThan(0.6);
    const u = Object.values(r.s.units).find((x) => x.side === 'UA' && x.recovering.length)!;
    const before = u.men;
    const back = u.recovering.reduce((s, x) => s + x.men, 0);
    // Rest far from the front for 30 days.
    for (const x of Object.values(r.s.units)) x.attack = null;
    runTicks(r.s, 31 * 24);
    expect(u.men).toBeGreaterThanOrEqual(before + back);
    expect(u.recovering).toHaveLength(0);
  });

  it('fatigue rises in battle and falls with rest; organisation comes back with rest', () => {
    const r = cityAttack(6);
    const u = Object.values(r.s.units).find((x) => x.side === 'UA')!;
    expect(u.fatigue).toBeGreaterThan(3000);
    const tired = u.fatigue;
    const org = u.org;
    // Pull back far from the front.
    u.province = city('lviv');
    u.move = null;
    runTicks(r.s, 5 * 24);
    expect(u.fatigue).toBeLessThan(tired - 2000);
    expect(u.org).toBeGreaterThan(org);
  });

  it('low morale and high fatigue weaken the attack', () => {
    const s = arena();
    const { target, from } = plainsPair();
    hold(s, 'RU', [target]);
    const run = (tired: boolean) => {
      const t = arena(9);
      hold(t, 'UA', [from]);
      hold(t, 'RU', [target]);
      const att = [place(t, 'UA', 'MEK22', from), place(t, 'UA', 'MEK22', from)];
      if (tired) for (const u of att) {
        u.fatigue = 9_000;
        u.morale = 1_000;
      }
      for (let i = 0; i < 3; i++) place(t, 'RU', 'BTGM', target);
      enqueueOrder(t, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
      step(t);
      step(t);
      return t.battles[target]!.ratio;
    };
    expect(run(true)).toBeLessThan(run(false) * 0.7);
  });

  it('the battle panel data lists the modifiers', () => {
    const s = arena(1);
    const [from, target] = ['UA1206009', 'UA6506005'];
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    s.provinces[target]!.fortifications.trenches = 20_000;
    const att = [place(s, 'UA', 'MEK22', from)];
    place(s, 'RU', 'BTGM', target).dug = true;
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
    step(s);
    step(s);
    const keys = s.battles[target]!.modifiers.map((m) => m.key);
    expect(keys).toContain('mod.river');
    expect(keys).toContain('mod.trenches');
    expect(keys).toContain('mod.noArtillery');
    expect(s.battles[target]!.modifiers.find((m) => m.key === 'mod.river')!.value).toBe(-5000);
    expect(s.battles[target]!.modifiers.find((m) => m.key === 'mod.trenches')!.value).toBe(2000);
  });

  it('a prepared breakthrough waits 7 days before it starts', () => {
    const s = arena(1);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    const att = [place(s, 'UA', 'MEK22', from), place(s, 'UA', 'ART', from)];
    place(s, 'RU', 'BTGM', target);
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'prepared' });
    runTicks(s, 24 * 6);
    expect(s.battles[target]).toBeUndefined();
    runTicks(s, 24 * 2);
    expect(s.battles[target] || s.provinces[target]!.owner === 'UA').toBeTruthy();
  });

  it('a dug-in unit needs 12 hours before it attacks', () => {
    const s = arena(1);
    const { target, from } = plainsPair();
    hold(s, 'UA', [from]);
    hold(s, 'RU', [target]);
    const u = place(s, 'UA', 'MEK22', from);
    u.dug = true;
    place(s, 'RU', 'BTGM', target);
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: [u.id], target, attackType: 'mechanized' });
    runTicks(s, 10);
    expect(s.battles[target]).toBeUndefined();
    runTicks(s, 4);
    expect(s.battles[target]).toBeDefined();
  });

  it('units far from the target march to it and then attack', () => {
    const s = arena(1);
    const { target, from } = plainsPair();
    hold(s, 'RU', [target]);
    const u = place(s, 'UA', 'MEK22', city('poltava'));
    place(s, 'RU', 'BTGM', target);
    enqueueOrder(s, 'UA', { type: 'attack', unitIds: [u.id], target, attackType: 'mechanized' });
    step(s);
    expect(u.move).not.toBeNull();
    expect(u.attack?.target).toBe(target);
    runTicks(s, 24 * 6);
    expect(s.provinces[target]!.owner === 'UA' || !!s.battles[target]).toBe(true);
    void from;
  });

  it('is deterministic and survives save and load in the middle of a battle', () => {
    const run = () => {
      const r = cityAttack(11);
      return r.s;
    };
    const a = cityAttack(12).s;
    void a;
    const s1 = arena(21);
    const target = city('kharkiv');
    const from = s1.provinces[target]!.neighbors.find((n) => !n.river)!.id;
    const build = () => {
      const s = arena(21);
      hold(s, 'UA', [from]);
      hold(s, 'RU', [target]);
      const att = [place(s, 'UA', 'MEK22', from, { id: 'ua_a1' }), place(s, 'UA', 'ART', from, { id: 'ua_a2' })];
      place(s, 'RU', 'BTGM', target, { id: 'ru_d1' });
      place(s, 'RU', 'BTGM', target, { id: 'ru_d2' });
      enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target, attackType: 'mechanized' });
      runTicks(s, 100);
      return s;
    };
    const x = build();
    const y = build();
    expect(stateChecksum(x)).toBe(stateChecksum(y));
    expect(x.battles[target]).toBeDefined();
    const z = deserializeState(serializeState(x));
    runTicks(x, 200);
    runTicks(z, 200);
    expect(stateChecksum(z)).toBe(stateChecksum(x));
    void run;
  });
});
