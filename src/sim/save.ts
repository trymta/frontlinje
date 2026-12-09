// Serialising GameState. Full save files (.ukrsave with header and compression,
// chapter 67 in docs/spilldesign2.md) come later; this is the core both build on.

import type { GameState } from './types';

/** Bump when the GameState format changes, and add a migration (chapter 67.9). */
export const SAVE_VERSION = 5;

export function serializeState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeState(json: string): GameState {
  const state = JSON.parse(json) as GameState;
  if (state.saveVersion === 3) migrate3to4(state as unknown as Record<string, unknown>);
  if (state.saveVersion === 4) migrate4to5(state);
  if (state.saveVersion !== SAVE_VERSION) {
    throw new Error(`save version ${state.saveVersion} is not supported (expected ${SAVE_VERSION})`);
  }
  return state;
}

/** FNV-1a 32-bit checksum of the serialised state. Used for determinism tests and, later, multiplayer. */
export function stateChecksum(state: GameState): string {
  const s = serializeState(state);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * Version 3 → 4 (phase 3b): battle phases, combat events, wear, artillery missions, stances
 * and battalion slots. Battles in progress continue in the assault phase.
 */
function migrate3to4(raw: Record<string, unknown>): void {
  const s = raw as unknown as GameState;
  s.nextBattleId = 1;
  s.endedBattles = [];
  s.combatEvents = [];
  s.nextCombatEventId = 1;
  for (const p of Object.values(s.provinces)) p.wear ??= 0;
  for (const u of Object.values(s.units)) {
    u.mission ??= 'support';
    u.firedAt ??= -1000;
    u.stance ??= 'line';
    u.posture ??= 'rest';
    u.slots ??= [];
    u.slotsProvince ??= u.province;
  }
  for (const b of Object.values(s.battles)) {
    const old = b as Partial<GameState['battles'][string]>;
    Object.assign(b, {
      id: s.nextBattleId++,
      attackType: old.attackType ?? 'mechanized',
      phase: 'assault',
      phaseStartTick: b.startTick,
      timeline: [{ phase: 'assault', tick: b.startTick }],
      lines: 0,
      linesTaken: 0,
      detected: false,
      outcome: null,
      history: [],
      log: [],
      supportFire: [],
      sorties: { UA: 0, RU: 0 },
      droneHits: { UA: 0, RU: 0 },
      reserves: { attacker: [], defender: [] },
    });
  }
  s.saveVersion = 4;
}

/**
 * Version 4 → 5 (phase 3c): battle samples carry the control percentage for the battle meter.
 * Old samples get the province's current control, so the trend starts flat.
 */
function migrate4to5(s: GameState): void {
  for (const b of [...Object.values(s.battles), ...s.endedBattles]) {
    const control = s.provinces[b.province]?.controlPct ?? 0;
    for (const h of b.history) (h as { control?: number }).control ??= control;
  }
  s.saveVersion = 5;
}
