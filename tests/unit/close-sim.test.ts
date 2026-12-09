// Levels 4 and 5 never change the game (docs/kamp.md, section 15, item 11): the same battle gives
// the same state tick for tick whether the close view watches it or not.

import { describe, expect, it } from 'vitest';
import { arena, hold, map, place } from '../helpers/arena';
import { anchorPos } from '../../src/sim/anchors';
import { enqueueOrder } from '../../src/sim/orders';
import { stateChecksum } from '../../src/sim/save';
import { step } from '../../src/sim/tick';
import { Choreography } from '../../src/render/close/choreography';
import type { GameState } from '../../src/sim/types';
import type { BattleView, UnitView } from '../../src/worker/protocol';

const M = 100;

function setup(): { s: GameState; target: string } {
  const s = arena(77);
  const terrain = new Map(map.provinces.map((p) => [p.id, p.terrain]));
  const p = map.provinces.find((q) => q.oblast === 'zaporizhzhia' && q.terrain === 'plains' && q.neighbors.some((n) => !n.river && terrain.get(n.id) === 'plains'))!;
  const from = p.neighbors.find((n) => !n.river && terrain.get(n.id) === 'plains')!.id;
  hold(s, 'UA', [from]);
  hold(s, 'RU', [p.id]);
  s.provinces[p.id]!.fortifications.trenches = 30_000;
  const att = [1, 2, 3].map((i) => place(s, 'UA', 'MEK22', from, { id: `ua_a${i}` }));
  for (let i = 0; i < 2; i++) place(s, 'RU', 'BTGM', p.id, { id: `ru_d${i}` }).dug = true;
  enqueueOrder(s, 'UA', { type: 'attack', unitIds: att.map((u) => u.id), target: p.id, attackType: 'mechanized' });
  return { s, target: p.id };
}

/** What the close view is given: views built from the state, and the tick's own events. */
function views(s: GameState): { units: UnitView[]; battles: BattleView[] } {
  const units = Object.values(s.units).map((u) => ({
    id: u.id,
    side: u.side,
    type: u.type,
    symbol: 'mech',
    men: u.men,
    battalions: Math.max(1, u.slots.length),
    equipmentFill: Math.round(u.equipmentFill / 100),
    province: u.province,
    legTo: u.move?.legTo ?? null,
    legProgress: 0,
    slots: u.slots.map((x) => x.anchor),
  })) as unknown as UnitView[];
  const battles = Object.values(s.battles).map((b) => ({
    id: b.id,
    province: b.province,
    attacker: b.attacker,
    phase: b.phase,
    lines: b.lines,
    linesTaken: b.linesTaken,
    attackers: [...b.attackers],
    defenders: [...b.defenders],
  })) as unknown as BattleView[];
  return { units, battles };
}

describe('the close view and the simulation', () => {
  it('gives the same game whether level 5 is open or closed', () => {
    const closed = setup();
    const open = setup();
    const c = new Choreography({
      anchor: (p, a) => {
        const pos = a ? anchorPos(p, a) : map.provinces.find((q) => q.id === p)?.center;
        return pos ? [pos[0] * M, pos[1] * M] : undefined;
      },
      center: (p) => {
        const q = map.provinces.find((x) => x.id === p);
        return q ? [q.center[0] * M, q.center[1] * M] : undefined;
      },
    });
    const centre = map.provinces.find((q) => q.id === open.target)!.center;
    const caps = { soldiers: 3000, vehicles: 250, effects: 8000 };
    let fought = 0;
    for (let t = 0; t < 400; t++) {
      step(closed.s);
      step(open.s);
      const v = views(open.s);
      const now = t * 1000;
      c.sync(v.units, v.battles, { x: centre[0] * M, y: centre[1] * M, r: 30_000 }, now, caps, 1000);
      // The live event objects of the tick, not copies: the view must only read them.
      c.play(open.s.combatEvents, now, 1000);
      for (let ms = 0; ms < 1000; ms += 250) c.update(now + ms, t * 60, () => true, caps);
      if (open.s.battles[open.target]) fought++;
      expect(stateChecksum(open.s)).toBe(stateChecksum(closed.s));
    }
    expect(fought).toBeGreaterThan(10);
    expect(c.soldiers.length).toBeGreaterThan(0);
  });
});
