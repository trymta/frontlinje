// Messages between the UI thread and the simulation worker.

import type { Command, Side, Speed } from '../sim/types';
import type { ProvinceStatic } from '../sim/types';

export type ToWorker =
  | { type: 'init'; scenarioId: string; seed: number; playerSide: Side; provinces: ProvinceStatic[] }
  | { type: 'order'; command: Command };

export interface ClockSnapshot {
  tick: number;
  /** ISO date-time in game time. */
  date: string;
  speed: Speed;
  paused: boolean;
}

/** Dynamic province fields as parallel arrays in the order of map.json provinces. */
export interface ControlSnapshot {
  /** 0 = UA, 1 = RU */
  owner: Uint8Array;
  controlPct: Uint8Array;
  greyZone: Uint8Array;
}

export type FromWorker =
  | { type: 'ready'; scenarioId: string; clock: ClockSnapshot; control: ControlSnapshot }
  | { type: 'clock'; clock: ClockSnapshot }
  | { type: 'control'; control: ControlSnapshot }
  | { type: 'error'; message: string };
