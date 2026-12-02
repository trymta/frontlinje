/// <reference lib="webworker" />
// Hosts the simulation in a Web Worker. Pacing (wall clock) lives here, never in src/sim.

import { enqueueOrder } from '../sim/orders';
import { scenarioSchema } from '../sim/scenario';
import { createGameState } from '../sim/state';
import { applyPendingOrders, step } from '../sim/tick';
import { dateAtTick, formatIsoDate } from '../sim/time';
import type { GameState, ProvinceStatic } from '../sim/types';
import type { ClockSnapshot, ControlSnapshot, FromWorker, ToWorker } from './protocol';

declare const self: DedicatedWorkerGlobalScope;

/** Ticks per real second for speeds 1–5 (24 at the highest, chapter 28). */
const TICKS_PER_SECOND = [0, 1, 2, 4, 8, 24];
const MAX_TICKS_PER_FRAME = 48;

const scenarioModules = import.meta.glob('../data/scenarios/*.json');

let state: GameState | null = null;
let order: string[] = [];
let lastControlKey = '';
let carry = 0;
let last = 0;

function post(msg: FromWorker, transfer: Transferable[] = []) {
  self.postMessage(msg, transfer);
}

function clock(s: GameState): ClockSnapshot {
  return { tick: s.tick, date: formatIsoDate(dateAtTick(s.startDate, s.tick)), speed: s.speed, paused: s.paused };
}

function control(s: GameState): ControlSnapshot {
  const n = order.length;
  const owner = new Uint8Array(n);
  const controlPct = new Uint8Array(n);
  const greyZone = new Uint8Array(n);
  order.forEach((id, i) => {
    const p = s.provinces[id]!;
    owner[i] = p.owner === 'RU' ? 1 : 0;
    controlPct[i] = p.controlPct;
    greyZone[i] = p.greyZone ? 1 : 0;
  });
  return { owner, controlPct, greyZone };
}

function controlKey(c: ControlSnapshot): string {
  let h = 0;
  for (let i = 0; i < c.owner.length; i++) h = (Math.imul(h, 31) + c.owner[i]! * 7 + c.controlPct[i]! + c.greyZone[i]! * 101) | 0;
  return String(h);
}

function loop() {
  const now = performance.now();
  const dt = Math.min(1, (now - last) / 1000);
  last = now;
  if (!state) return;
  if (state.paused) {
    applyPendingOrders(state);
    return;
  }
  carry += dt * TICKS_PER_SECOND[state.speed]!;
  let n = Math.min(Math.floor(carry), MAX_TICKS_PER_FRAME);
  carry -= Math.floor(carry);
  if (n === 0 && state.orderQueue.length) applyPendingOrders(state);
  while (n-- > 0) step(state);
  post({ type: 'clock', clock: clock(state) });
  const c = control(state);
  const key = controlKey(c);
  if (key !== lastControlKey) {
    lastControlKey = key;
    post({ type: 'control', control: c }, [c.owner.buffer, c.controlPct.buffer, c.greyZone.buffer]);
  }
}

self.onmessage = async (e: MessageEvent<ToWorker>) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') {
      const load = scenarioModules[`../data/scenarios/${msg.scenarioId}.json`];
      if (!load) throw new Error(`unknown scenario ${msg.scenarioId}`);
      const mod = (await load()) as { default: unknown };
      const scenario = scenarioSchema.parse(mod.default);
      const provinces: ProvinceStatic[] = msg.provinces;
      order = provinces.map((p) => p.id);
      state = createGameState(provinces, scenario, { seed: msg.seed, playerSide: msg.playerSide });
      const c = control(state);
      lastControlKey = controlKey(c);
      post({ type: 'ready', scenarioId: scenario.id, clock: clock(state), control: c }, [c.owner.buffer, c.controlPct.buffer, c.greyZone.buffer]);
      last = performance.now();
    } else if (msg.type === 'order' && state) {
      enqueueOrder(state, state.playerSide, msg.command);
      if (state.paused) {
        applyPendingOrders(state);
        post({ type: 'clock', clock: clock(state) });
      }
    }
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};

setInterval(loop, 1000 / 30);
