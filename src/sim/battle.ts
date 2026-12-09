// Battle state and its five phases (docs/kamp.md, section 4).
//
//   buildup      Oppmarsj: the attackers gather on the front places. The defender may spot it
//                (drones, intelligence) and then gets +10 % defence for the battle.
//   preparation  Forberedende ild: artillery and drones fire on the defenders' positions.
//   approach     Framrykking: the attackers cross the drone zone and the minefields. An attack
//                that runs out of organisation here never reaches the assault.
//   assault      Kamp om stillingene: the hourly combat formula and the control percentage.
//   decision     Avgjørelse: one tick, when the province falls or the attack is over.
//
// The control percentage tells how far the attacker has got through the defence lines:
// 0–33 % the first line, 33–66 % the second, 66–100 % the third and the towns. A province has as
// many lines as its trench level gives (0: none, 1–2: one, 3–4: two, 5: three); in a layer
// without a line the attacker gains control twice as fast.

import { BALANCE, type Balance } from './balance';
import { emit } from './combatEvents';
import { FORT_LEVEL, BATTLE_PHASES, type AttackType, type Battle, type BattlePhase, type GameState, type Province, type Side } from './types';

/** Defence lines from the trench level (stored in ten-thousandths of a level). */
export function linesFromTrenches(trenches: number): number {
  const level = Math.floor(trenches / FORT_LEVEL);
  if (level >= 5) return 3;
  if (level >= 3) return 2;
  if (level >= 1) return 1;
  return 0;
}

/**
 * Lines in a province. Built-up areas fight street by street, so a city counts as three lines
 * even without trenches (estimate: it keeps city battles from going twice as fast through
 * "empty" layers).
 */
export function provinceLines(p: Pick<Province, 'terrain' | 'fortifications'>): number {
  return p.terrain === 'urban' ? 3 : linesFromTrenches(p.fortifications.trenches);
}

/** Lines broken at a control percentage: 0–33 → 0, 33–66 → 1, 66–99 → 2, 100 → 3. */
export function linesTakenAt(controlPct: number): number {
  if (controlPct >= 100) return 3;
  if (controlPct >= 66) return 2;
  if (controlPct >= 33) return 1;
  return 0;
}

/** The layer the fight is in at a control percentage: 0, 1 or 2. */
export function layerAt(controlPct: number): number {
  return Math.min(2, linesTakenAt(controlPct));
}

/** Control gain is doubled in a layer that has no defence line. */
export function layerControlFactor(controlPct: number, lines: number): number {
  return layerAt(controlPct) >= lines ? 2 : 1;
}

/** Hours each phase lasts for an attack type (0 skips the phase). */
export function phaseHours(phase: BattlePhase, type: AttackType, b: Balance = BALANCE): number {
  const p = b.battle;
  if (phase === 'buildup') return p.buildupHours[type];
  if (phase === 'preparation') return p.preparationHours[type];
  if (phase === 'approach') return p.approachHours[type];
  return 0;
}

export function newBattle(state: GameState, province: string, attacker: Side, attackType: AttackType): Battle {
  const p = state.provinces[province]!;
  return {
    id: state.nextBattleId++,
    province,
    attacker,
    attackType,
    startTick: state.tick,
    phase: 'buildup',
    phaseStartTick: state.tick,
    timeline: [{ phase: 'buildup', tick: state.tick }],
    lines: provinceLines(p),
    linesTaken: linesTakenAt(p.controlPct),
    detected: false,
    outcome: null,
    history: [],
    log: [],
    supportFire: [],
    sorties: { UA: 0, RU: 0 },
    droneHits: { UA: 0, RU: 0 },
    reserves: { attacker: [], defender: [] },
    attackers: [],
    defenders: [],
    controlCarry: 0,
    ratio: 0,
    widthAttacker: 0,
    widthDefender: 0,
    lossesAttacker: { killed: 0, wounded: 0, missing: 0 },
    lossesDefender: { killed: 0, wounded: 0, missing: 0 },
    equipmentLostAttacker: 0,
    equipmentLostDefender: 0,
    modifiers: [],
  };
}

/** Move a battle to a later phase and note it in the timeline and the event stream. */
export function enterPhase(state: GameState, battle: Battle, phase: BattlePhase): void {
  if (BATTLE_PHASES.indexOf(phase) <= BATTLE_PHASES.indexOf(battle.phase)) return;
  battle.phase = phase;
  battle.phaseStartTick = state.tick;
  battle.timeline.push({ phase, tick: state.tick });
  emit(state, { battle: battle.province, type: 'phase', province: battle.province, magnitude: BATTLE_PHASES.indexOf(phase) }, battle);
}

/**
 * The phase a battle should be in this tick, from how long the current one has lasted. Phases
 * with 0 hours are skipped; an attack against nobody (or a fleeing enemy) goes straight to the
 * assault.
 */
export function advancePhase(state: GameState, battle: Battle, skipToAssault: boolean, b: Balance = BALANCE): void {
  if (battle.phase === 'decision' || battle.phase === 'assault') return;
  if (skipToAssault) {
    enterPhase(state, battle, 'assault');
    return;
  }
  // A phase with 0 hours passes in the same tick.
  let i = BATTLE_PHASES.indexOf(battle.phase);
  const assault = BATTLE_PHASES.indexOf('assault');
  while (i < assault && state.tick - battle.phaseStartTick >= phaseHours(BATTLE_PHASES[i]!, battle.attackType, b)) {
    i += 1;
    // Phases with 0 hours are skipped and left out of the timeline.
    while (i < assault && phaseHours(BATTLE_PHASES[i]!, battle.attackType, b) === 0) i += 1;
    enterPhase(state, battle, BATTLE_PHASES[i]!);
  }
}

/** Record one hour for the graph. Older samples are thinned so a long battle keeps its whole shape. */
export function sampleHistory(battle: Battle, tick: number, ratio: number, orgAttacker: number, orgDefender: number, control: number, max = 240): void {
  battle.history.push({ tick, ratio, orgAttacker, orgDefender, control });
  if (battle.history.length > max) battle.history = battle.history.filter((_, i) => i % 2 === 0 || i === battle.history.length - 1);
}

/** Close a battle: the decision phase, the outcome, and a copy kept for the battle panel. */
export function endBattle(state: GameState, battle: Battle, outcome: Battle['outcome']): void {
  if (battle.outcome) return;
  enterPhase(state, battle, 'decision');
  battle.outcome = outcome;
  state.endedBattles.push(battle);
  if (state.endedBattles.length > 12) state.endedBattles.splice(0, state.endedBattles.length - 12);
}
