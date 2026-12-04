// Battalions on anchor points (docs/kamp.md, section 2: Hvor troppene står inne i en provins).
//
// Each formation has one slot per battalion. The posture follows from what the formation does:
//
//   attack        on the front places towards the target, the rest right behind (rear places)
//   defend_line   spread over the front places towards the threat, one per place, rest in the rear
//   depth         half on the front places, half in a second line (rear places nearest the threat)
//   reserve       on the rear places
//   march         on the road between provinces: no anchor
//   rest          in the towns and rear places away from the front
//
// Artillery battalions stand on the artillery places. A battalion the player moves to another
// anchor stays there until the formation changes posture or province. A battalion on a
// strongpoint (height or forest edge) gets the strongpoint's defence bonus in combat.

import { anchorExists, anchorKind, anchorPos, artilleryAnchors, frontAnchors, rearAnchors, townAnchors } from './anchors';
import { battalionsOf } from './combat';
import type { BattalionSlot, GameState, Posture, Side, Unit } from './types';

const otherSide = (s: Side): Side => (s === 'UA' ? 'RU' : 'UA');

/** The posture a formation has now, from its orders and surroundings. */
export function postureOf(state: GameState, u: Unit): Posture {
  if (u.move) return 'march';
  if (u.attack) return 'attack';
  if (u.stance === 'reserve') return 'reserve';
  const p = state.provinces[u.province]!;
  const threatened = !!state.battles[u.province] || p.neighbors.some((n) => state.provinces[n.id]?.owner === otherSide(u.side));
  if (!threatened) return 'rest';
  return u.stance === 'depth' ? 'depth' : 'defend_line';
}

/** Neighbours a formation faces: its attack target, or the provinces the enemy attacks from or holds. */
export function facingOf(state: GameState, u: Unit): string[] {
  if (u.attack) return [u.attack.target];
  const p = state.provinces[u.province]!;
  const battle = state.battles[u.province];
  if (battle && battle.attacker !== u.side) {
    const from = new Set<string>();
    for (const id of battle.attackers) {
      const a = state.units[id];
      if (a && a.attack?.target === u.province) from.add(a.province);
    }
    const list = [...from].filter((id) => p.neighbors.some((n) => n.id === id)).sort();
    if (list.length) return list;
  }
  return p.neighbors
    .filter((n) => state.provinces[n.id]?.owner === otherSide(u.side))
    .map((n) => n.id)
    .sort();
}

/** Front places towards the given neighbours, taken in turn from each, middle first. */
function interleavedFront(province: string, facing: string[]): string[] {
  const lists = facing.map((n) => frontAnchors(province, n));
  const out: string[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) out.push(l[i]!);
  return out;
}

/** Rear places sorted by distance to the facing neighbours' front (second line first). */
function rearNearest(state: GameState, province: string, facing: string[]): string[] {
  const rear = rearAnchors(province);
  if (!facing.length) return rear;
  const targets = facing.map((n) => state.provinces[n]!.center);
  const d = (id: string) => {
    const p = anchorPos(province, id)!;
    let best = Infinity;
    for (const t of targets) best = Math.min(best, (p[0] - t[0]) ** 2 + (p[1] - t[1]) ** 2);
    return best;
  };
  return [...rear].sort((a, b) => d(a) - d(b) || (a < b ? -1 : 1));
}

/** Take the first free anchor from the list; when all are taken, share them in turn. */
function take(list: string[], used: Map<string, number>): string | null {
  if (!list.length) return null;
  let best = list[0]!;
  for (const id of list) {
    const n = used.get(id) ?? 0;
    if (n === 0) {
      best = id;
      break;
    }
    if (n < (used.get(best) ?? 0)) best = id;
  }
  used.set(best, (used.get(best) ?? 0) + 1);
  return best;
}

const ORDER: Record<Posture, number> = { attack: 0, defend_line: 1, depth: 2, reserve: 3, rest: 4, march: 5 };

/**
 * Place every formation's battalions. Runs at the end of each tick; formations in the same
 * province share the anchors, attackers first, then defenders, reserves and resting units.
 */
export function stepPlacement(state: GameState): void {
  const byProvince = new Map<string, Unit[]>();
  for (const id of Object.keys(state.units).sort()) {
    const u = state.units[id]!;
    const posture = postureOf(state, u);
    if (posture !== u.posture || u.slotsProvince !== u.province) {
      // New posture or province: the player's own placements no longer apply.
      for (const s of u.slots) s.manual = false;
    }
    u.posture = posture;
    if (posture === 'march') {
      u.slots = [];
      u.slotsProvince = u.province;
      continue;
    }
    const key = `${u.province}|${u.side}`;
    let l = byProvince.get(key);
    if (!l) byProvince.set(key, (l = []));
    l.push(u);
  }
  for (const key of [...byProvince.keys()].sort()) {
    const units = byProvince.get(key)!.sort((a, b) => ORDER[a.posture] - ORDER[b.posture] || (a.id < b.id ? -1 : 1));
    const province = units[0]!.province;
    const used = new Map<string, number>();
    // Manual slots hold their anchor first.
    for (const u of units)
      if (u.slotsProvince === province)
        for (const s of u.slots) if (s.manual && anchorExists(province, s.anchor)) used.set(s.anchor, (used.get(s.anchor) ?? 0) + 1);
    for (const u of units) placeUnit(state, u, province, used);
  }
}

function placeUnit(state: GameState, u: Unit, province: string, used: Map<string, number>): void {
  const n = battalionsOf(u);
  const keep = u.slotsProvince === province ? u.slots : [];
  const slots: BattalionSlot[] = [];
  const facing = facingOf(state, u);
  const front = interleavedFront(province, facing);
  const rear = rearNearest(state, province, facing);
  const towns = townAnchors(province);
  const artillery = artilleryAnchors(province);
  const frontCount =
    u.posture === 'attack' || u.posture === 'defend_line' ? n : u.posture === 'depth' ? Math.ceil(n / 2) : 0;
  for (let i = 0; i < n; i++) {
    const old = keep[i];
    if (old?.manual && anchorExists(province, old.anchor)) {
      slots.push({ anchor: old.anchor, manual: true });
      continue;
    }
    let anchor: string | null;
    if (u.type === 'artillery') anchor = take(artillery, used);
    else if (u.posture === 'rest') anchor = take(i === 0 ? towns : [...towns, ...rear], used);
    else if (i < frontCount) {
      // One battalion per front place; when the places run out the rest stand right behind.
      const free = front.filter((id) => !used.get(id));
      anchor = free.length ? take(free, used) : take(rear, used);
    } else anchor = take(rear, used);
    slots.push({ anchor: anchor ?? towns[0] ?? 'r:0', manual: false });
  }
  u.slots = slots;
  u.slotsProvince = province;
}

/** Player order: one battalion to another anchor in its province. Returns false if not allowed. */
export function moveBattalion(state: GameState, u: Unit, battalion: number, anchor: string): boolean {
  if (u.move || u.posture === 'march') return false;
  if (!Number.isInteger(battalion) || battalion < 0 || battalion >= u.slots.length) return false;
  if (u.slotsProvince !== u.province || !anchorExists(u.province, anchor)) return false;
  u.slots[battalion] = { anchor, manual: true };
  return true;
}

/** Share of a formation's battalions on strongpoints, basis points. */
export function strongpointShareBp(u: Unit): number {
  if (!u.slots.length || u.slotsProvince !== u.province) return 0;
  const on = u.slots.filter((s) => anchorKind(s.anchor) === 'strongpoint').length;
  return Math.floor((on * 10_000) / u.slots.length);
}
