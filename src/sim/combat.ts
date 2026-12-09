// Battles (docs/design.md, Formler og startverdier: Kamp, and chapter 8 in docs/spilldesign.md).
//
// Every tick, in every province someone attacks:
//
//   attack  = sum over battalions(soft × (1 − hardness_target) + hard × hardness_target)
//             × experience × supply × (1 − fatigue / 200) × morale × modifiers
//   defence = sum over battalions(defence) × fortifications × terrain
//   hits:     attack up to the defence hits with 10 %, attack above it with 40 %
//   per hit:  −0.05 organisation and −0.015 % strength for the target
//   control:  the attacker gains max(0, ratio − 1) × 2 points per tick, / 5 in a city
//
// Unit stats are per battalion (unit-types.json) times the formation's battalions and its
// strength (average of manning and equipment). Only the battalions that fit in the front
// width fight. The side that runs out of organisation retreats to a province it holds; the
// province changes hands at 100 % control.

import { BALANCE, type Balance } from './balance';
import { advancePhase, endBattle, layerControlFactor, linesTakenAt, newBattle, provinceLines, sampleHistory } from './battle';
import { emit, pick } from './combatEvents';
import { ONE, clamp, divRound, mulFx } from './fixed';
import { hasFoliage, isBadWeather, isNight, weatherAt } from './environment';
import { strongpointShareBp } from './placement';
import { assignSupport, flySorties, type DroneTarget } from './support';
import { addWear, droneConcealment, wornTerrainDefense } from './wear';
import { distanceToSideKm10 } from './frontline';
import { isHeavy, orderMove, routeFor, unitIds, unitSpeed } from './movement';
import { nextInt, nextRange } from './rng';
import { templateInfo, UNIT_TYPE_STATS } from './unitTypes';
import { FORT_LEVEL, type AttackType, type Battle, type Casualties, type GameState, type ModifierView, type Province, type Side, type Unit, type UnitTypeId } from './types';

export const otherSide = (s: Side): Side => (s === 'UA' ? 'RU' : 'UA');

const INFANTRY: readonly UnitTypeId[] = ['infantry', 'territorial', 'air_assault', 'marines', 'special', 'mech'];
const ARMOUR: readonly UnitTypeId[] = ['mech', 'tank'];

export function battalionsOf(u: Unit): number {
  return templateInfo(u.template).battalions;
}

export function engineersOf(u: Unit): number {
  return templateInfo(u.template).engineers;
}

export function menFull(u: Unit): number {
  return templateInfo(u.template).men;
}

/** Manning in basis points (men / template men). */
export function manningBp(u: Unit): number {
  return clamp(divRound(u.men * ONE, menFull(u)), 0, ONE);
}

/** Strength in basis points: the average of manning and equipment fill. */
export function strengthBp(u: Unit): number {
  return divRound(manningBp(u) + u.equipmentFill, 2);
}

/** Random rounding: a/b rounded down, plus one with chance (remainder / b). Keeps small losses alive. */
export function randRound(state: GameState, a: number, b: number): number {
  if (a <= 0) return 0;
  const q = Math.floor(a / b);
  const r = a - q * b;
  return r > 0 && nextInt(state.rng, b) < r ? q + 1 : q;
}

/** Factor for experience 0–5: 0.8 + 0.1 per level. */
export function experienceFactor(exp: number): number {
  return 8000 + 1000 * exp;
}

/** Factor for fatigue: 1 − fatigue / 200 (fatigue 0–100). */
export function fatigueFactor(fatigueH: number): number {
  return ONE - divRound(fatigueH, 2);
}

/** Factor for morale: 0.6 at 0, 1.0 at 100. */
export function moraleFactor(moraleH: number): number {
  return 6000 + divRound(4000 * moraleH, ONE);
}

/** Organisation weight in the strength ratio: 0.25 at 0, 1.0 at 100. */
export function orgFactor(orgH: number): number {
  return 2500 + divRound(7500 * orgH, ONE);
}

/** Raw attack of a unit against targets of the given hardness (0–100), ×100, at full participation. */
export function baseAttack(u: Unit, hardness: number): number {
  const t = UNIT_TYPE_STATS[u.type];
  const perBn = t.softAttack * (100 - hardness) + t.hardAttack * hardness;
  return divRound(perBn * battalionsOf(u) * strengthBp(u), ONE);
}

/** Raw defence of a unit, ×100. */
export function baseDefense(u: Unit): number {
  return divRound(UNIT_TYPE_STATS[u.type].defense * 100 * battalionsOf(u) * strengthBp(u), ONE);
}

/** Expected hits ×100 when `attack` meets `defense` (both ×100): 10 % up to the defence, 40 % above. */
export function expectedHitsX100(attack: number, defense: number, b: Balance = BALANCE): number {
  const c = b.combat;
  const low = Math.min(attack, defense);
  const high = Math.max(0, attack - defense);
  return divRound(low * c.hitChanceUpToDefense + high * c.hitChanceAboveDefense, ONE);
}

/** Control gain in hundredths of a point per tick for a strength ratio (basis points). */
export function controlGain(ratioBp: number, urban: boolean, typeControlBp: number, b: Balance = BALANCE): number {
  const c = b.combat;
  const g = divRound(Math.max(0, ratioBp - ONE) * c.controlPerRatio, ONE);
  return divRound(mulFx(g, typeControlBp), urban ? c.cityControlDivisor : 1);
}

/** Front width for one side in a province: battalion places by terrain. */
export function frontWidth(p: Pick<Province, 'terrain'>, b: Balance = BALANCE): number {
  return b.combat.frontWidth[p.terrain];
}

/** Attacker width: +50 % per extra direction, at most +100 %; half over a river (crossing points). */
export function attackerWidth(p: Pick<Province, 'terrain'>, directions: number, allOverRiver: boolean, b: Balance = BALANCE): number {
  const c = b.combat;
  const extra = Math.min(c.maxExtraWidthPct, c.extraDirectionWidthPct * Math.max(0, directions - 1));
  let w = divRound(frontWidth(p, b) * (100 + extra), 100);
  if (allOverRiver) w = Math.max(1, divRound(w * c.riverWidthPct, 100));
  return w;
}

/** Whether a group can make this kind of attack (chapter 8, Krav). */
export function attackRequirementMet(units: readonly Unit[], type: AttackType): boolean {
  if (type === 'mechanized') return units.some((u) => ARMOUR.includes(u.type));
  if (type === 'infiltration') return units.some((u) => INFANTRY.includes(u.type) && u.type !== 'mech');
  return units.some((u) => u.type === 'artillery') && units.some((u) => engineersOf(u) > 0 || u.type === 'engineer');
}

interface Participant {
  u: Unit;
  /** Share of the unit in the front width, basis points. */
  share: number;
  /** Battalions in the width (share × battalions), ×ONE. */
  weight: number;
  /** For attackers: whether the unit attacks over a river. */
  river: boolean;
}

/** Fill the front width: highest organisation first, then by id. */
function fillWidth(units: Unit[], width: number, river: (u: Unit) => boolean): Participant[] {
  const sorted = [...units].sort((a, b) => b.org - a.org || (a.id < b.id ? -1 : 1));
  const out: Participant[] = [];
  let left = width;
  for (const u of sorted) {
    if (left <= 0) break;
    const bn = battalionsOf(u);
    const take = Math.min(bn, left);
    left -= take;
    out.push({ u, share: divRound(take * ONE, bn), weight: take * ONE, river: river(u) });
  }
  return out;
}

/** Weighted average of a per-attack-type value over the attackers, by battalions in the width. */
function typeAverage(parts: Participant[], value: (t: AttackType) => number): number {
  let w = 0;
  let s = 0;
  for (const p of parts) {
    w += p.weight;
    s += p.weight * value(p.u.attack?.type ?? 'mechanized');
  }
  return w ? divRound(s, w) : value('mechanized');
}

function avgHardness(parts: Participant[]): number {
  let w = 0;
  let s = 0;
  for (const p of parts) {
    w += p.weight;
    s += p.weight * UNIT_TYPE_STATS[p.u.type].hardness;
  }
  return w ? divRound(s, w) : 0;
}

function addCasualties(c: Casualties, men: number, b: Balance): { killed: number; wounded: number; missing: number } {
  const sp = b.combat.casualtySplitPct;
  const killed = divRound(men * sp.killed, 100);
  const missing = divRound(men * sp.missing, 100);
  const wounded = Math.max(0, men - killed - missing);
  c.killed += killed;
  c.wounded += wounded;
  c.missing += missing;
  return { killed, wounded, missing };
}

/** Apply losses of men and equipment to a unit and record them. Wounded may come back later. */
export function takeLosses(state: GameState, u: Unit, men: number, equipmentH: number, battleLosses: Casualties, b: Balance): void {
  men = Math.min(men, u.men);
  u.men -= men;
  u.equipmentFill = Math.max(0, u.equipmentFill - equipmentH);
  const c = addCasualties(battleLosses, men, b);
  const total = state.casualties[u.side];
  total.killed += c.killed;
  total.wounded += c.wounded;
  total.missing += c.missing;
  state.prisoners[otherSide(u.side)] += divRound(c.missing, 2);
  // 40 % of the wounded return within 30 days if evacuation works; 30 % worse in the drone zone.
  const back = divRound(divRound(c.wounded * b.combat.woundedReturnPct, 100) * b.combat.droneZoneEvacuationPct, 100);
  if (back > 0) {
    const at = state.tick + b.combat.woundedReturnDays * 24;
    const last = u.recovering[u.recovering.length - 1];
    if (last && last.at === at) last.men += back;
    else u.recovering.push({ at, men: back });
  }
}

/** Neighbour province to fall back to: own, not in battle if possible, fewest enemy neighbours, then id. */
export function retreatTarget(state: GameState, u: Unit, from: string): string | null {
  const p = state.provinces[from]!;
  const enemy = otherSide(u.side);
  let best: { id: string; key: [number, number] } | null = null;
  for (const n of p.neighbors) {
    const q = state.provinces[n.id]!;
    if (q.owner !== u.side) continue;
    const key: [number, number] = [state.battles[n.id] ? 1 : 0, q.neighbors.filter((m) => state.provinces[m.id]!.owner === enemy).length];
    if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && (key[1] < best.key[1] || (key[1] === best.key[1] && n.id < best.id)))) best = { id: n.id, key };
  }
  return best?.id ?? null;
}

function sendTo(u: Unit, target: string): void {
  u.move = { target, legTo: null, legTotal: 0, legElapsed: 0, returning: false, path: [target] };
  u.attack = null;
  u.dug = false;
  u.readyIn = 0;
}

/** Remove a unit that surrenders: its men become prisoners. */
function surrender(state: GameState, u: Unit): void {
  const battle = state.battles[u.province];
  emit(state, { battle: battle ? u.province : null, type: 'surrender', target: u.id, province: u.province, anchor: u.slots[0]?.anchor ?? null, magnitude: u.men, side: u.side }, battle);
  state.casualties[u.side].missing += u.men;
  state.prisoners[otherSide(u.side)] += u.men;
  state.eventLog.push({ tick: state.tick, key: 'event.unitSurrendered', params: { unit: u.id, men: u.men } });
  for (const plan of Object.values(state.plans)) plan.unitIds = plan.unitIds.filter((id) => id !== u.id);
  delete state.units[u.id];
}

/** Organisation 0: the unit flees to a neighbour it holds, losing equipment, men and morale (chapter 8). */
export function rout(state: GameState, u: Unit, from: string, b: Balance = BALANCE): void {
  const to = retreatTarget(state, u, from);
  if (!to) {
    surrender(state, u);
    return;
  }
  const c = b.combat;
  const lossPct = nextRange(state.rng, c.routEquipmentLossPct[0], c.routEquipmentLossPct[1]);
  u.equipmentFill -= divRound(u.equipmentFill * lossPct, 100);
  const captured = divRound(u.men * c.routCapturedPct, 100);
  u.men -= captured;
  state.casualties[u.side].missing += captured;
  state.prisoners[otherSide(u.side)] += captured;
  u.morale = clamp(u.morale + c.moraleRout, 0, ONE);
  u.org = 0;
  const battle = state.battles[from];
  emit(state, { battle: battle ? from : null, type: 'rout', target: u.id, province: from, anchor: u.slots[0]?.anchor ?? null, magnitude: battalionsOf(u), side: u.side }, battle);
  sendTo(u, to);
  state.eventLog.push({ tick: state.tick, key: 'event.unitRouted', params: { unit: u.id, province: from } });
}

/** The province is lost with the unit still in it: an orderly retreat if it can, else surrender. */
function forcedRetreat(state: GameState, u: Unit, from: string, b: Balance): void {
  const to = retreatTarget(state, u, from);
  if (!to) {
    surrender(state, u);
    return;
  }
  u.equipmentFill -= divRound(u.equipmentFill * b.combat.plannedRetreatEquipmentLossPct, 100);
  u.morale = clamp(u.morale + b.combat.moraleRetreat, 0, ONE);
  const battle = state.battles[from];
  emit(state, { battle: battle ? from : null, type: 'retreat', target: u.id, province: from, anchor: u.slots[0]?.anchor ?? null, magnitude: battalionsOf(u), side: u.side }, battle);
  sendTo(u, to);
}

/** The attacker reaches 100 %: the province changes hands. */
export function captureProvince(state: GameState, provinceId: string, by: Side, attackers: Unit[], routed: boolean, b: Balance = BALANCE): void {
  const p = state.provinces[provinceId]!;
  const loser = p.owner;
  p.owner = by;
  p.controlPct = 0;
  p.greyZone = false;
  // Captured trenches face the wrong way (chapter 4).
  p.fortifications.trenches = Math.max(0, p.fortifications.trenches - b.fortifications.capturedLoss);
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    if (u.side === loser && u.province === provinceId) forcedRetreat(state, u, provinceId, b);
    else if (u.side === loser && u.move?.legTo === provinceId && !u.move.returning) {
      // On the way in: turn back.
      u.move.returning = true;
      u.move.path = [];
      u.move.target = u.province;
    }
  }
  const battle = state.battles[provinceId];
  if (routed && attackers.length)
    emit(state, { battle: battle ? provinceId : null, type: 'breakthrough', source: attackers[0]!.id, province: provinceId, magnitude: attackers.length, side: by }, battle);
  for (const u of attackers) {
    if (!state.units[u.id]) continue;
    u.morale = clamp(u.morale + b.combat.moraleVictory, 0, ONE);
    sendTo(u, provinceId);
    if (routed && UNIT_TYPE_STATS[u.type].heavy) u.exploitUntil = state.tick + b.combat.exploitHours;
  }
  if (battle) endBattle(state, battle, 'taken');
  delete state.battles[provinceId];
  state.eventLog.push({ tick: state.tick, key: 'event.provinceTaken', params: { province: provinceId, side: by } });
}

/** Units attacking each province this tick, by province id. */
function gatherAttacks(state: GameState): Map<string, Unit[]> {
  const out = new Map<string, Unit[]>();
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    const a = u.attack;
    if (!a) continue;
    const target = state.provinces[a.target];
    if (!target || target.owner === u.side) {
      u.attack = null; // taken already, or gone
      continue;
    }
    if (u.move || u.readyIn > 0) continue;
    const here = state.provinces[u.province]!;
    if (!here.neighbors.some((n) => n.id === a.target)) continue;
    if (a.prepareIn > 0) {
      a.prepareIn -= 1;
      continue;
    }
    let l = out.get(a.target);
    if (!l) out.set(a.target, (l = []));
    l.push(u);
  }
  return out;
}

export interface BattleTick {
  ratio: number;
  attackerParts: number;
  defenderParts: number;
}

/**
 * Units that fought this tick (in the front width: fatigue rises) and units that are part of a
 * battle at all (reserves included: no organisation comes back while the battle goes on).
 */
export interface Fought {
  fought: Set<string>;
  engaged: Set<string>;
}

/** One tick of every battle. Returns the ids of the units that fought. */
export function stepCombat(state: GameState, b: Balance = BALANCE): Fought {
  const fought: Fought = { fought: new Set(), engaged: new Set() };
  const attacks = gatherAttacks(state);
  // Battles nobody attacks any more are over.
  for (const pid of Object.keys(state.battles).sort())
    if (!attacks.has(pid)) {
      endBattle(state, state.battles[pid]!, 'abandoned');
      delete state.battles[pid];
    }
  const pids = [...attacks.keys()].sort();
  for (const pid of pids) {
    const attackers = attacks.get(pid)!;
    const side = attackers[0]!.side;
    let battle = state.battles[pid];
    if (battle && (battle.attacker !== side || battle.outcome)) {
      endBattle(state, battle, 'abandoned');
      battle = undefined;
    }
    if (!battle) {
      state.battles[pid] = newBattle(state, pid, side, attackers[0]!.attack!.type);
      state.eventLog.push({ tick: state.tick, key: 'event.battleStarted', params: { province: pid, side } });
    }
  }
  // Step 3 needs to know every battle first: artillery outside supports the nearest one.
  const support = assignSupport(state, pids, b);
  for (const pid of pids) {
    const battle = state.battles[pid];
    if (!battle) continue;
    const attackers = attacks.get(pid)!.filter((u) => state.units[u.id] && u.side === battle.attacker && u.attack?.target === pid && !u.move);
    if (!attackers.length) continue;
    resolveBattle(state, battle, state.provinces[pid]!, attackers, fought, support.get(pid), b);
  }
  return fought;
}

/** Where a formation's k-th battalion stands, for an event. */
function spot(u: Unit, k: number): { province: string; anchor: string | null } {
  if (u.slots.length && u.slotsProvince === u.province) return { province: u.province, anchor: u.slots[k % u.slots.length]!.anchor };
  return { province: u.province, anchor: null };
}

/** Weighted average organisation of the formations in the width. */
function avgOrg(parts: Participant[]): number {
  let w = 0;
  let s = 0;
  for (const p of parts) {
    w += p.weight;
    s += p.weight * p.u.org;
  }
  return w ? divRound(s, w) : 0;
}

/** Vehicles an equipment loss stands for, rounded by a hash of the event counter (graphics only). */
function vehiclesLost(state: GameState, u: Unit, equipmentH: number, b: Balance): number {
  const perBn = b.events.vehiclesPerBattalion[u.type] ?? 0;
  const x1000 = Math.floor((equipmentH * perBn * battalionsOf(u)) / 10);
  const whole = Math.floor(x1000 / 1000);
  return whole + (pick(state, 1000, 17) < x1000 - whole * 1000 ? 1 : 0);
}

/**
 * One tick of one battle, in the nine steps of docs/kamp.md section 5:
 *   1 who fights, 2 fire from each battalion, 3 support from outside, 4 spread the hits,
 *   5 defence takes some away, 6 hits become losses, 7 control, 8 morale, 9 combat events
 *   (written as they happen). The phase decides which steps count.
 */
function resolveBattle(state: GameState, battle: Battle, p: Province, attackers: Unit[], fought: Fought, support: Record<Side, Unit[]> | undefined, b: Balance): void {
  const c = b.combat;
  const bb = b.battle;
  const pid = p.id;
  const defenders = unitIds(state)
    .map((id) => state.units[id]!)
    .filter((u) => u.side === p.owner && u.province === pid);

  // 1. Who fights: the front width, highest organisation first. The rest wait in reserve.
  const nbOf = (u: Unit) => state.provinces[u.province]!.neighbors.find((n) => n.id === pid)!;
  const overRiver = (u: Unit) => !!nbOf(u).river;
  const directions = new Set(attackers.map((u) => u.province));
  const allRiver = [...directions].every((d) => !!state.provinces[d]!.neighbors.find((n) => n.id === pid)!.river);
  const wA = attackerWidth(p, directions.size, allRiver, b);
  const wD = frontWidth(p, b);
  const att = fillWidth(attackers, wA, overRiver);
  const def = fillWidth(defenders, wD, () => false);
  for (const x of att) if (!battle.attackers.includes(x.u.id)) battle.attackers.push(x.u.id);
  for (const x of def) if (!battle.defenders.includes(x.u.id)) battle.defenders.push(x.u.id);
  battle.attackers.sort();
  battle.defenders.sort();
  battle.widthAttacker = att.reduce((s, x) => s + x.weight, 0) / ONE;
  battle.widthDefender = def.reduce((s, x) => s + x.weight, 0) / ONE;
  const inWidth = new Set([...att, ...def].map((x) => x.u.id));
  battle.reserves = {
    attacker: attackers.filter((u) => !inWidth.has(u.id)).map((u) => u.id),
    defender: defenders.filter((u) => !inWidth.has(u.id)).map((u) => u.id),
  };

  // The phase: buildup, preparation and approach take their hours; a fleeing or absent enemy
  // means straight to the assault.
  const orgA = avgOrg(att);
  const orgD = avgOrg(def);
  const skip = !def.length || orgD < bb.skipBelowDefenderOrg || att.every((x) => state.tick < x.u.exploitUntil);
  advancePhase(state, battle, skip, b);
  const phase = battle.phase;
  // The layers laid out when the battle began stay layers: preparatory fire wears the trenches
  // down (less defence), but does not erase a line. New digging can add one.
  battle.lines = Math.max(battle.lines, provinceLines(p));
  if (phase !== 'buildup') {
    for (const u of attackers) fought.engaged.add(u.id);
    for (const u of defenders) fought.engaged.add(u.id);
  }

  const urban = p.terrain === 'urban';
  const f = p.fortifications;
  const weather = weatherAt(state, pid);
  const bad = isBadWeather(weather);
  const night = isNight(state, b);

  // The defender may spot the buildup: +10 % defence for the battle.
  if (phase === 'buildup' && !battle.detected && def.length) {
    let chance = bb.detectPerHourPct[p.owner] * 100;
    if (night) chance = divRound(chance, 2);
    if (bad) chance = divRound(chance, 2);
    if (nextInt(state.rng, ONE) < chance) {
      battle.detected = true;
      emit(state, { battle: pid, type: 'buildup_detected', province: pid, magnitude: 1, side: p.owner }, battle);
      state.eventLog.push({ tick: state.tick, key: 'event.buildupDetected', params: { province: pid, side: p.owner } });
    }
  }

  // 2. Fire from each battalion: attack and defence with the shared modifiers.
  const dugIn = f.trenches > 0 || defenders.some((u) => u.dug);
  const types = new Set(att.map((x) => x.u.type));
  const has = (t: UnitTypeId[]) => t.some((x) => types.has(x));
  const mods: ModifierView[] = [];
  const typeTrench = typeAverage(att, (t) => c.attackTypes[t].trenchFactor);
  const typeMines = typeAverage(att, (t) => c.attackTypes[t].mineVulnerability);
  const typeControl = typeAverage(att, (t) => c.attackTypes[t].control);
  const mechShare = typeAverage(att, (t) => (t === 'mechanized' ? ONE : 0));
  const minesMod = divRound(divRound(f.mines * c.minesAttackPerLevel, FORT_LEVEL) * typeMines, ONE);
  const obstaclesMod = divRound(divRound(f.obstacles * c.obstaclesAttackPerLevel, FORT_LEVEL) * mechShare, ONE);
  const armsCount = [has(['infantry', 'territorial', 'air_assault', 'marines', 'special', 'mech']), has(['tank']), has(['artillery'])].filter(Boolean).length;
  const combined = Math.min(c.combinedArmsMax, c.combinedArmsPer * armsCount);
  const noArt = dugIn && !has(['artillery']) ? c.noArtilleryVsDugIn : 0;
  const noInf = urban && !has(['infantry', 'territorial', 'air_assault', 'marines', 'special', 'mech']) ? c.noInfantryInCity : 0;
  const nightMod = night ? divRound(c.nightNoThermal * (100 - c.thermalSharePct[battle.attacker]), 100) : 0;
  const droneFactor = bad ? c.badWeatherDroneFactor : ONE;
  const droneA = mulFx(c.droneBonusPct[battle.attacker] * 100, droneFactor);
  const droneD = mulFx(c.droneBonusPct[p.owner] * 100, droneFactor);
  const trenchBonus = mulFx(divRound(f.trenches * c.trenchDefensePerLevel, FORT_LEVEL), typeTrench);
  const terrainDef = wornTerrainDefense(p.terrain, p.wear, b);
  const detected = battle.detected ? bb.detectedDefense : 0;
  const defMult = mulFx(terrainDef, ONE + trenchBonus + detected);
  const sharedAtt = minesMod + obstaclesMod + combined + noArt + noInf + nightMod + droneA;
  if (minesMod) mods.push({ key: 'mod.mines', side: 'attacker', value: minesMod });
  if (obstaclesMod) mods.push({ key: 'mod.obstacles', side: 'attacker', value: obstaclesMod });
  if (combined) mods.push({ key: 'mod.combinedArms', side: 'attacker', value: combined });
  if (noArt) mods.push({ key: 'mod.noArtillery', side: 'attacker', value: noArt });
  if (noInf) mods.push({ key: 'mod.noInfantryCity', side: 'attacker', value: noInf });
  if (nightMod) mods.push({ key: 'mod.night', side: 'attacker', value: nightMod });
  if (droneA) mods.push({ key: 'mod.drones', side: 'attacker', value: droneA });
  if (att.some((x) => x.river)) mods.push({ key: 'mod.river', side: 'attacker', value: c.riverAttack });
  if (terrainDef !== ONE) mods.push({ key: `mod.terrain.${p.terrain}`, side: 'defender', value: terrainDef - ONE });
  if (trenchBonus) mods.push({ key: 'mod.trenches', side: 'defender', value: trenchBonus });
  if (detected) mods.push({ key: 'mod.detected', side: 'defender', value: detected });
  if (droneD) mods.push({ key: 'mod.drones', side: 'defender', value: droneD });

  const hD = avgHardness(def);
  const hA = avgHardness(att);
  const common = (u: Unit) => mulFx(mulFx(experienceFactor(u.experience), fatigueFactor(u.fatigue)), moraleFactor(u.morale));

  let sumAtt = 0;
  let sumAttRatio = 0;
  let artAtt = 0;
  for (const x of att) {
    const own = (x.river ? c.riverAttack : 0) + (state.tick < x.u.exploitUntil ? c.exploitAttack : 0);
    const mult = Math.max(1000, ONE + sharedAtt + own);
    const a = mulFx(mulFx(mulFx(baseAttack(x.u, hD), x.share), common(x.u)), mult);
    sumAtt += a;
    sumAttRatio += mulFx(a, orgFactor(x.u.org));
    if (x.u.type === 'artillery') artAtt += a;
  }
  let sumDef = 0;
  let sumDefRatio = 0;
  let sumDefAttack = 0;
  let artDef = 0;
  let strongpoint = 0;
  for (const x of def) {
    const sp = mulFx(bb.strongpointDefense, strongpointShareBp(x.u));
    strongpoint += mulFx(sp, x.share);
    const d = mulFx(mulFx(mulFx(baseDefense(x.u), x.share), defMult), ONE + sp);
    sumDef += d;
    sumDefRatio += mulFx(d, orgFactor(x.u.org));
    const a = mulFx(mulFx(mulFx(baseAttack(x.u, hA), x.share), common(x.u)), ONE + droneD);
    sumDefAttack += a;
    if (x.u.type === 'artillery') artDef += a;
  }
  if (strongpoint && def.length) mods.push({ key: 'mod.strongpoint', side: 'defender', value: divRound(strongpoint, def.length) });
  let sumAttDefense = 0;
  for (const x of att) sumAttDefense += mulFx(baseDefense(x.u), x.share);

  // 3. Support from outside: artillery with the Støtte mission within range. Drones fly their
  //    sorties below; aircraft wait for the air war (phase 5).
  battle.supportFire = [];
  const supportValue = (u: Unit, h: number) => divRound(mulFx(baseAttack(u, h), common(u)) * b.support.supportFirePct, 100);
  const firing = phase !== 'buildup';
  for (const u of support?.[battle.attacker] ?? []) {
    const v = supportValue(u, hD);
    battle.supportFire.push({ side: battle.attacker, unit: u.id, kind: 'artillery', value: v });
    if (!firing) continue;
    sumAtt += v;
    sumAttRatio += mulFx(v, orgFactor(u.org));
    artAtt += v;
  }
  for (const u of support?.[p.owner] ?? []) {
    const v = supportValue(u, hA);
    battle.supportFire.push({ side: p.owner, unit: u.id, kind: 'artillery', value: v });
    if (!firing) continue;
    sumDefAttack += v;
    artDef += v;
  }

  // The strength ratio is shown in every phase (an estimate before the assault).
  const ratio = def.length ? (sumDefRatio > 0 ? divRound(sumAttRatio * ONE, sumDefRatio) : 100 * ONE) : 100 * ONE;
  battle.ratio = Math.min(ratio, 100 * ONE);
  battle.modifiers = mods;
  sampleHistory(battle, state.tick, battle.ratio, orgA, orgD, state.provinces[battle.province]!.controlPct);
  if (phase === 'buildup') return;

  // Artillery fires: from the artillery places, into the defenders' (or attackers') positions.
  const shooters = (side: Side) => [
    ...(side === battle.attacker ? att : def).filter((x) => x.u.type === 'artillery').map((x) => x.u),
    ...(support?.[side] ?? []),
  ];
  let impacts = 0;
  const fireArtillery = (side: Side, targets: Participant[]) => {
    for (const u of shooters(side)) {
      u.firedAt = state.tick;
      const s = spot(u, 0);
      const bn = battalionsOf(u);
      emit(state, { battle: pid, type: 'arty_fire', source: u.id, province: s.province, anchor: s.anchor, magnitude: bn });
      if (!targets.length) continue;
      const n = Math.min(4, bn);
      for (let k = 0; k < n; k++) {
        const t = targets[pick(state, targets.length, k)]!.u;
        const ts = spot(t, pick(state, 8, k + 3));
        emit(state, { battle: pid, type: 'arty_impact', source: u.id, target: t.id, province: ts.province, anchor: ts.anchor, magnitude: 1 + pick(state, 3, k + 5) });
        if (ts.province === pid) impacts += 1;
      }
    }
  };
  fireArtillery(battle.attacker, def);
  if (phase !== 'preparation' || artDef > 0) fireArtillery(p.owner, att);

  // 4–6. Hits are spread over the formations in the width by battalions; trenches take some
  //      away; each hit costs organisation and strength (men and equipment).
  const spread = () => 100 - c.randomSpreadPct + nextInt(state.rng, 2 * c.randomSpreadPct + 1);
  const trenchLoss = ONE - divRound(f.trenches * c.trenchLossReductionPerLevel, FORT_LEVEL);
  const wDef = def.reduce((s, x) => s + x.weight, 0);
  const wAtt = att.reduce((s, x) => s + x.weight, 0);
  const typeAtt = (u: Unit) => c.attackTypes[u.attack?.type ?? 'mechanized'];
  const lossEvents = (u: Unit, men: number, eq: number, side: Side) => {
    const s = spot(u, pick(state, 8, 21));
    if (men > 0) emit(state, { battle: pid, type: 'infantry_losses', target: u.id, province: s.province, anchor: s.anchor, magnitude: men, side });
    const v = Math.min(3, vehiclesLost(state, u, eq, b));
    for (let k = 0; k < v; k++) {
      const destroyed = pick(state, 100, k + 31) < b.events.destroyedPct;
      emit(state, { battle: pid, type: destroyed ? 'vehicle_destroyed' : 'vehicle_damaged', target: u.id, province: s.province, anchor: s.anchor, magnitude: 1, equipment: u.type, side }, battle);
    }
  };

  /** Hits on the defenders; lossPct scales men and equipment (100 in the assault). */
  const hitDefenders = (hitsOnDef: number, lossPct: number) => {
    if (!def.length || hitsOnDef <= 0) return;
    for (const x of def) {
      fought.fought.add(x.u.id);
      const r = spread();
      let hits = divRound(divRound(hitsOnDef * x.weight, wDef) * r, 100);
      hits = mulFx(hits, trenchLoss);
      let orgLoss = mulFx(divRound(divRound(mulFx(hitsOnDef, trenchLoss) * r, 100) * c.orgPerHit, 100), x.share);
      if (urban) orgLoss = mulFx(orgLoss, c.urbanDefenderOrgDamage);
      x.u.org = Math.max(0, x.u.org - orgLoss);
      const men = lossPct === 100 ? randRound(state, menFull(x.u) * hits * c.strengthPerHit, 10_000_000) : randRound(state, menFull(x.u) * hits * c.strengthPerHit * lossPct, 1_000_000_000);
      const eq = lossPct === 100 ? randRound(state, hits * c.strengthPerHit, 1000) : randRound(state, hits * c.strengthPerHit * lossPct, 100_000);
      takeLosses(state, x.u, men, eq, battle.lossesDefender, b);
      battle.equipmentLostDefender += eq;
      lossEvents(x.u, men, eq, p.owner);
    }
  };
  /** Hits on the attackers. `fight`: they are fighting (fatigue), not just being shelled. */
  const hitAttackers = (hitsOnAtt: number, lossPct: number, fight: boolean) => {
    if (!att.length) return;
    for (const x of att) {
      if (fight) fought.fought.add(x.u.id);
      const r = spread();
      const hits = divRound(divRound(hitsOnAtt * x.weight, wAtt) * r, 100);
      let orgLoss = mulFx(divRound(divRound(hitsOnAtt * r, 100) * c.orgPerHit, 100), x.share);
      if (x.river && fight) orgLoss += mulFx(c.riverCrossingOrgPerTick, x.share);
      x.u.org = Math.max(0, x.u.org - orgLoss);
      const t = typeAtt(x.u);
      const men = lossPct === 100 ? randRound(state, mulFx(menFull(x.u) * hits * c.strengthPerHit, t.menLoss), 10_000_000) : randRound(state, mulFx(menFull(x.u) * hits * c.strengthPerHit, t.menLoss) * lossPct, 1_000_000_000);
      const eq = lossPct === 100 ? randRound(state, mulFx(hits * c.strengthPerHit, t.equipmentLoss), 1000) : randRound(state, mulFx(hits * c.strengthPerHit, t.equipmentLoss) * lossPct, 100_000);
      takeLosses(state, x.u, men, eq, battle.lossesAttacker, b);
      battle.equipmentLostAttacker += eq;
      lossEvents(x.u, men, eq, battle.attacker);
    }
  };

  if (phase === 'preparation') {
    // Forberedende ild: only artillery fires. The defenders lose organisation; trenches and
    // minefields wear down. The defenders' own artillery answers.
    const hitsOnDef = expectedHitsX100(artAtt, sumDef, b);
    hitDefenders(hitsOnDef, bb.preparationLossPct);
    const wearDown = divRound(hitsOnDef * bb.preparationTrenchPerHit, 100);
    f.trenches = Math.max(0, f.trenches - wearDown);
    f.mines = Math.max(0, f.mines - wearDown);
    if (artDef > 0) hitAttackers(expectedHitsX100(artDef, sumAttDefense, b), bb.preparationLossPct, false);
  } else if (phase === 'approach') {
    // Framrykking: the attackers cross the drone zone and the minefields under the defenders'
    // fire. Only their artillery can answer.
    hitAttackers(expectedHitsX100(divRound(sumDefAttack * bb.approachFirePct, 100), sumAttDefense, b), 100, true);
    const mineLevel = divRound(f.mines * bb.approachMineEquipmentPerLevel, FORT_LEVEL);
    const mineOrg = divRound(f.mines * bb.approachMineOrgPerLevel, FORT_LEVEL);
    if (mineLevel > 0 || mineOrg > 0)
      for (const x of att) {
        const vuln = typeAtt(x.u).mineVulnerability;
        x.u.org = Math.max(0, x.u.org - mulFx(mulFx(mineOrg, vuln), x.share));
        const eq = mulFx(mulFx(mineLevel, vuln), x.share);
        if (eq <= 0) continue;
        takeLosses(state, x.u, 0, eq, battle.lossesAttacker, b);
        battle.equipmentLostAttacker += eq;
        const s = spot(x.u, pick(state, 8, 41));
        emit(state, { battle: pid, type: 'mine', target: x.u.id, province: s.province, anchor: s.anchor, magnitude: eq, equipment: x.u.type, side: battle.attacker });
      }
    if (battle.phaseStartTick === state.tick && battle.attackType !== 'infiltration') {
      const s = spot(att[0]?.u ?? attackers[0]!, 0);
      emit(state, { battle: pid, type: 'smoke', source: attackers[0]!.id, province: s.province, anchor: s.anchor, magnitude: 2 });
      emit(state, { battle: pid, type: 'ew_on', province: pid, magnitude: b.support.drones.ewPct[p.owner], side: p.owner });
    }
    if (artAtt > 0) hitDefenders(expectedHitsX100(divRound(artAtt * bb.approachArtilleryPct, 100), sumDef, b), bb.preparationLossPct);
  } else {
    // Kamp om stillingene: the full exchange of fire.
    const hitsOnDef = def.length ? expectedHitsX100(sumAtt, sumDef, b) : 0;
    const hitsOnAtt = att.length ? expectedHitsX100(sumDefAttack, sumAttDefense, b) : 0;
    hitDefenders(hitsOnDef, 100);
    hitAttackers(hitsOnAtt, 100, true);
    const n = Math.min(6, 1 + Math.floor(hitsOnDef / 1500));
    for (let k = 0; k < n && att.length && def.length; k++) {
      const from = att[pick(state, att.length, k)]!.u;
      const to = def[pick(state, def.length, k + 50)]!.u;
      const s = spot(to, pick(state, 8, k + 60));
      emit(state, { battle: pid, type: 'direct_fire', source: from.id, target: to.id, province: s.province, anchor: s.anchor, magnitude: 1 });
    }
    const m = Math.min(6, 1 + Math.floor(hitsOnAtt / 1500));
    for (let k = 0; k < m && att.length && def.length; k++) {
      const from = def[pick(state, def.length, k + 70)]!.u;
      const to = att[pick(state, att.length, k + 80)]!.u;
      const s = spot(to, pick(state, 8, k + 90));
      emit(state, { battle: pid, type: 'direct_fire', source: from.id, target: to.id, province: s.province, anchor: s.anchor, magnitude: 1 });
    }
    addWear(p, b.wear.perAssaultHour);
  }
  addWear(p, impacts * b.wear.perArtilleryImpact);

  // Drone sorties of both sides (part of step 3, with their own losses).
  const droneHit = (lossesOf: Casualties, side: 'attacker' | 'defender') => (u: Unit, men: number, eq: number) => {
    takeLosses(state, u, men, eq, lossesOf, b);
    if (side === 'attacker') battle.equipmentLostAttacker += eq;
    else battle.equipmentLostDefender += eq;
  };
  const attTargets: DroneTarget[] = att.map((x) => ({ u: x.u, moving: phase === 'approach' || phase === 'assault' }));
  const defTargets: DroneTarget[] = def.map((x) => ({ u: x.u, moving: false }));
  flySorties(state, battle, battle.attacker, defTargets, phase, droneHit(battle.lossesDefender, 'defender'), b);
  flySorties(state, battle, p.owner, attTargets, phase, droneHit(battle.lossesAttacker, 'attacker'), b);

  // 7. Control, in the assault only. Twice as fast through a layer without a defence line.
  if (phase === 'assault') {
    const base = def.length ? controlGain(ratio, urban, typeControl, b) : divRound(c.emptyControlPerTick, urban ? c.cityControlDivisor : 1);
    battle.controlCarry += base * layerControlFactor(p.controlPct, battle.lines);
    const add = Math.floor(battle.controlCarry / 100);
    battle.controlCarry -= add * 100;
    p.controlPct = Math.min(100, p.controlPct + add);
    for (let k = 0; k < Math.min(3, add); k++) {
      const t = def.length ? def[pick(state, def.length, k + 100)]!.u : null;
      const s = t ? spot(t, pick(state, 8, k + 110)) : { province: pid, anchor: null };
      emit(state, { battle: pid, type: 'position_taken', source: att[0]?.u.id ?? null, target: t?.id ?? null, province: s.province, anchor: s.anchor, magnitude: p.controlPct });
    }
    // 8. Morale: a lost defence line costs the defenders morale.
    const taken = linesTakenAt(p.controlPct);
    for (let l = battle.linesTaken; l < Math.min(taken, 3); l++)
      if (l < battle.lines) {
        emit(state, { battle: pid, type: 'line_lost', province: pid, magnitude: l + 1, side: p.owner }, battle);
        for (const u of defenders) u.morale = clamp(u.morale + bb.lineLostMorale, 0, ONE);
      }
    battle.linesTaken = taken;
  }

  // Out of organisation: defenders flee, attackers give up.
  let routed = false;
  for (const x of def)
    if (x.u.org <= 0 && state.units[x.u.id]) {
      rout(state, x.u, pid, b);
      routed = true;
    }
  for (const x of att)
    if (x.u.org < c.attackerStopOrg && x.u.attack) {
      x.u.attack = null;
      x.u.morale = clamp(x.u.morale + c.moraleAttackFailed, 0, ONE);
      state.eventLog.push({ tick: state.tick, key: 'event.attackFailed', params: { unit: x.u.id, province: pid } });
    }
  if (p.controlPct >= 100) {
    captureProvince(state, pid, battle.attacker, att.map((x) => x.u).filter((u) => u.attack), routed || !def.length, b);
    return;
  }
  // Nobody attacks any more: the attack is over (an approach that fails never reaches the assault).
  if (attackers.every((u) => !u.attack)) endBattle(state, battle, phase === 'approach' || phase === 'preparation' ? 'approachFailed' : 'attackFailed');
}

/** Drone zone: vehicles moving within 15 km of the front lose 2 % of their equipment per day. */
export function stepDroneZone(state: GameState, b: Balance = BALANCE): void {
  const z = b.droneZone;
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    if (!u.move || u.readyIn > 0) continue;
    const exposure = UNIT_TYPE_STATS[u.type].droneExposure;
    if (!exposure) continue;
    const at = u.move.legTo ?? u.province;
    if (distanceToSideKm10(state, at, otherSide(u.side)) > z.km * 10) continue;
    const weather = isBadWeather(weatherAt(state, at)) ? b.combat.badWeatherDroneFactor : ONE;
    const perDay = mulFx(divRound(z.equipmentLossPerDay * exposure, 100), weather);
    u.equipmentFill = Math.max(0, u.equipmentFill - randRound(state, perDay, 24));
  }
}

/**
 * Concentrations near the front are found and shelled: battalions of a side in a front
 * province above 1.5 × the front width (scaled by area) lose organisation and men, less
 * under cover of forest, cities, night and bad weather.
 */
export function stepConcentration(state: GameState, b: Balance = BALANCE): void {
  const k = b.droneZone.concentration;
  const byProvince = new Map<string, Unit[]>();
  for (const id of unitIds(state)) {
    const u = state.units[id]!;
    if (u.move?.legTo) continue;
    let l = byProvince.get(u.province);
    if (!l) byProvince.set(u.province, (l = []));
    l.push(u);
  }
  const night = isNight(state, b);
  const foliage = hasFoliage(state, b);
  for (const pid of [...byProvince.keys()].sort()) {
    const p = state.provinces[pid]!;
    const units = byProvince.get(pid)!;
    for (const side of ['UA', 'RU'] as const) {
      const mine = units.filter((u) => u.side === side);
      if (!mine.length) continue;
      if (distanceToSideKm10(state, pid, otherSide(side)) > b.droneZone.km * 10) continue;
      const bn = mine.reduce((s, u) => s + battalionsOf(u), 0);
      const area = Math.max(1, divRound(Math.floor(p.areaKm2), k.referenceAreaKm2));
      const limit = divRound(frontWidth(p, b) * k.limitPctOfWidth * area, 100);
      if (bn <= limit) continue;
      let cover = droneConcealment(p.terrain, p.wear, foliage, b);
      if (night) cover = mulFx(cover, k.night);
      if (isBadWeather(weatherAt(state, pid))) cover = mulFx(cover, k.badWeather);
      const excess = divRound((bn - limit) * ONE, bn);
      const hit = mulFx(excess, cover);
      for (const u of mine) {
        u.org = Math.max(0, u.org - mulFx(k.orgPerHour, hit));
        const men = randRound(state, u.men * k.menPerDayPct * hit, 100 * 24 * ONE);
        if (men > 0) takeLosses(state, u, men, 0, { killed: 0, wounded: 0, missing: 0 }, b);
      }
    }
  }
}

/**
 * Give a unit an attack order. A unit next to the target attacks from where it stands; any
 * other unit first moves to the province next to the target on its fastest route there.
 * Returns false if the target cannot be reached.
 */
export function orderAttack(state: GameState, u: Unit, target: string, type: AttackType, b: Balance = BALANCE): boolean {
  const p = state.provinces[target];
  if (!p || p.owner === u.side) return false;
  const midLeg = !!u.move && u.move.legTo !== null;
  const here = state.provinces[u.province]!;
  const adjacent = here.neighbors.some((n) => n.id === target);
  if (adjacent && !midLeg) {
    u.move = null;
    if (u.dug) {
      u.dug = false;
      u.readyIn = b.combat.dugInReadyHours;
    }
  } else {
    const r = routeFor(state, u.side, unitSpeed(u, state.tick), u.province, target, isHeavy(u), target);
    if (!r) return false;
    const staging = r.path.length >= 2 ? r.path[r.path.length - 2]! : u.province;
    if (!orderMove(state, u, staging)) return false;
  }
  u.attack = { target, type, prepareIn: type === 'prepared' ? b.combat.preparedHours : 0 };
  return true;
}
