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
import { ONE, clamp, divRound, mulFx } from './fixed';
import { hasFoliage, isBadWeather, isNight, weatherAt } from './environment';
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

function emptyCasualties(): Casualties {
  return { killed: 0, wounded: 0, missing: 0 };
}

function newBattle(state: GameState, province: string, attacker: Side): Battle {
  return {
    province,
    attacker,
    startTick: state.tick,
    attackers: [],
    defenders: [],
    controlCarry: 0,
    ratio: 0,
    widthAttacker: 0,
    widthDefender: 0,
    lossesAttacker: emptyCasualties(),
    lossesDefender: emptyCasualties(),
    equipmentLostAttacker: 0,
    equipmentLostDefender: 0,
    modifiers: [],
  };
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
function typeAverage(parts: Participant[], pick: (t: AttackType) => number): number {
  let w = 0;
  let s = 0;
  for (const p of parts) {
    w += p.weight;
    s += p.weight * pick(p.u.attack?.type ?? 'mechanized');
  }
  return w ? divRound(s, w) : pick('mechanized');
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
function takeLosses(state: GameState, u: Unit, men: number, equipmentH: number, battleLosses: Casualties, b: Balance): void {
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
  for (const u of attackers) {
    if (!state.units[u.id]) continue;
    u.morale = clamp(u.morale + b.combat.moraleVictory, 0, ONE);
    sendTo(u, provinceId);
    if (routed && UNIT_TYPE_STATS[u.type].heavy) u.exploitUntil = state.tick + b.combat.exploitHours;
  }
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
  for (const l of attacks.values()) for (const u of l) fought.engaged.add(u.id);
  // Battles nobody attacks any more are over.
  for (const pid of Object.keys(state.battles).sort()) if (!attacks.has(pid)) delete state.battles[pid];
  for (const pid of [...attacks.keys()].sort()) {
    const attackers = attacks.get(pid)!;
    const side = attackers[0]!.side;
    const p = state.provinces[pid]!;
    let battle = state.battles[pid];
    if (!battle || battle.attacker !== side) {
      battle = newBattle(state, pid, side);
      state.battles[pid] = battle;
      state.eventLog.push({ tick: state.tick, key: 'event.battleStarted', params: { province: pid, side } });
    }
    resolveBattle(state, battle, p, attackers.filter((u) => u.side === side), fought, b);
  }
  return fought;
}

function resolveBattle(state: GameState, battle: Battle, p: Province, attackers: Unit[], fought: Fought, b: Balance): void {
  const c = b.combat;
  const pid = p.id;
  const defenders = unitIds(state)
    .map((id) => state.units[id]!)
    .filter((u) => u.side === p.owner && u.province === pid);
  for (const u of defenders) fought.engaged.add(u.id);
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

  const urban = p.terrain === 'urban';
  const f = p.fortifications;
  const weather = weatherAt(state, pid);
  const bad = isBadWeather(weather);
  const night = isNight(state, b);
  const dugIn = f.trenches > 0 || defenders.some((u) => u.dug);
  const types = new Set(att.map((x) => x.u.type));
  const has = (t: UnitTypeId[]) => t.some((x) => types.has(x));

  // Shared modifiers (basis points, added to 1.0).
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
  const defMult = mulFx(c.terrainDefense[p.terrain], ONE + trenchBonus);
  const sharedAtt = minesMod + obstaclesMod + combined + noArt + noInf + nightMod + droneA;
  if (minesMod) mods.push({ key: 'mod.mines', side: 'attacker', value: minesMod });
  if (obstaclesMod) mods.push({ key: 'mod.obstacles', side: 'attacker', value: obstaclesMod });
  if (combined) mods.push({ key: 'mod.combinedArms', side: 'attacker', value: combined });
  if (noArt) mods.push({ key: 'mod.noArtillery', side: 'attacker', value: noArt });
  if (noInf) mods.push({ key: 'mod.noInfantryCity', side: 'attacker', value: noInf });
  if (nightMod) mods.push({ key: 'mod.night', side: 'attacker', value: nightMod });
  if (droneA) mods.push({ key: 'mod.drones', side: 'attacker', value: droneA });
  if (att.some((x) => x.river)) mods.push({ key: 'mod.river', side: 'attacker', value: c.riverAttack });
  if (c.terrainDefense[p.terrain] !== ONE) mods.push({ key: `mod.terrain.${p.terrain}`, side: 'defender', value: c.terrainDefense[p.terrain] - ONE });
  if (trenchBonus) mods.push({ key: 'mod.trenches', side: 'defender', value: trenchBonus });
  if (droneD) mods.push({ key: 'mod.drones', side: 'defender', value: droneD });

  const hD = avgHardness(def);
  const hA = avgHardness(att);
  const common = (u: Unit) => mulFx(mulFx(experienceFactor(u.experience), fatigueFactor(u.fatigue)), moraleFactor(u.morale));

  // Attack and defence values (×100) for each participant.
  let sumAtt = 0;
  let sumAttRatio = 0;
  const attackOf = new Map<string, number>();
  for (const x of att) {
    const own = (x.river ? c.riverAttack : 0) + (state.tick < x.u.exploitUntil ? c.exploitAttack : 0);
    const mult = Math.max(1000, ONE + sharedAtt + own);
    const a = mulFx(mulFx(mulFx(baseAttack(x.u, hD), x.share), common(x.u)), mult);
    attackOf.set(x.u.id, a);
    sumAtt += a;
    sumAttRatio += mulFx(a, orgFactor(x.u.org));
  }
  let sumDef = 0;
  let sumDefRatio = 0;
  let sumDefAttack = 0;
  for (const x of def) {
    const d = mulFx(mulFx(baseDefense(x.u), x.share), defMult);
    sumDef += d;
    sumDefRatio += mulFx(d, orgFactor(x.u.org));
    sumDefAttack += mulFx(mulFx(mulFx(baseAttack(x.u, hA), x.share), common(x.u)), ONE + droneD);
  }
  let sumAttDefense = 0;
  for (const x of att) sumAttDefense += mulFx(baseDefense(x.u), x.share);

  // Hits on each side, spread over the participants by battalions in the width.
  const spread = () => 100 - c.randomSpreadPct + nextInt(state.rng, 2 * c.randomSpreadPct + 1);
  const trenchLoss = ONE - divRound(f.trenches * c.trenchLossReductionPerLevel, FORT_LEVEL);
  const hitsOnDef = def.length ? expectedHitsX100(sumAtt, sumDef, b) : 0;
  const hitsOnAtt = att.length ? expectedHitsX100(sumDefAttack, sumAttDefense, b) : 0;
  const wDef = def.reduce((s, x) => s + x.weight, 0);
  const wAtt = att.reduce((s, x) => s + x.weight, 0);
  const typeAtt = (u: Unit) => c.attackTypes[u.attack?.type ?? 'mechanized'];

  // Organisation is lost by every formation in the width (by its share of the width); men and
  // equipment are lost in proportion to the battalions each formation has in the width.
  for (const x of def) {
    fought.fought.add(x.u.id);
    const r = spread();
    let hits = divRound(divRound(hitsOnDef * x.weight, wDef) * r, 100);
    hits = mulFx(hits, trenchLoss);
    let orgLoss = mulFx(divRound(divRound(mulFx(hitsOnDef, trenchLoss) * r, 100) * c.orgPerHit, 100), x.share);
    if (urban) orgLoss = mulFx(orgLoss, c.urbanDefenderOrgDamage);
    x.u.org = Math.max(0, x.u.org - orgLoss);
    const men = randRound(state, menFull(x.u) * hits * c.strengthPerHit, 10_000_000);
    const eq = randRound(state, hits * c.strengthPerHit, 1000);
    takeLosses(state, x.u, men, eq, battle.lossesDefender, b);
    battle.equipmentLostDefender += eq;
  }
  for (const x of att) {
    fought.fought.add(x.u.id);
    const r = spread();
    const hits = divRound(divRound(hitsOnAtt * x.weight, wAtt) * r, 100);
    let orgLoss = mulFx(divRound(divRound(hitsOnAtt * r, 100) * c.orgPerHit, 100), x.share);
    if (x.river) orgLoss += mulFx(c.riverCrossingOrgPerTick, x.share);
    x.u.org = Math.max(0, x.u.org - orgLoss);
    const t = typeAtt(x.u);
    const men = randRound(state, mulFx(menFull(x.u) * hits * c.strengthPerHit, t.menLoss), 10_000_000);
    const eq = randRound(state, mulFx(hits * c.strengthPerHit, t.equipmentLoss), 1000);
    takeLosses(state, x.u, men, eq, battle.lossesAttacker, b);
    battle.equipmentLostAttacker += eq;
  }

  // Control.
  const ratio = def.length ? (sumDefRatio > 0 ? divRound(sumAttRatio * ONE, sumDefRatio) : 100 * ONE) : 100 * ONE;
  battle.ratio = Math.min(ratio, 100 * ONE);
  battle.modifiers = mods;
  const gain = def.length ? controlGain(ratio, urban, typeControl, b) : divRound(c.emptyControlPerTick, urban ? c.cityControlDivisor : 1);
  battle.controlCarry += gain;
  const add = Math.floor(battle.controlCarry / 100);
  battle.controlCarry -= add * 100;
  p.controlPct = Math.min(100, p.controlPct + add);

  // Out of organisation: defenders flee, attackers give up.
  let routed = false;
  for (const x of def)
    if (x.u.org <= 0 && state.units[x.u.id]) {
      rout(state, x.u, pid, b);
      routed = true;
    }
  for (const x of att)
    if (x.u.org < c.attackerStopOrg) {
      x.u.attack = null;
      x.u.morale = clamp(x.u.morale + c.moraleAttackFailed, 0, ONE);
      state.eventLog.push({ tick: state.tick, key: 'event.attackFailed', params: { unit: x.u.id, province: pid } });
    }
  if (p.controlPct >= 100) {
    captureProvince(state, pid, battle.attacker, att.map((x) => x.u).filter((u) => u.attack), routed || !def.length, b);
  }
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
      let cover = k.concealment[p.terrain];
      if (p.terrain === 'forest' && foliage) cover = k.foliageForest;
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
