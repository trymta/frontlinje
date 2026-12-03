// Serialising GameState. Full save files (.ukrsave with header and compression,
// chapter 67 in docs/spilldesign2.md) come later; this is the core both build on.

import type { GameState } from './types';

/** Bump when the GameState format changes, and add a migration (chapter 67.9). */
export const SAVE_VERSION = 1;

export function serializeState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeState(json: string): GameState {
  const state = JSON.parse(json) as GameState;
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
