/// <reference lib="webworker" />
// Hosts the simulation in a Web Worker. Pacing (wall clock) lives here, never in src/sim.

import { enqueueOrder } from '../sim/orders';
import { scenarioSchema } from '../sim/scenario';
import { createGameState } from '../sim/state';
import { applyPendingOrders, step } from '../sim/tick';
import { dateAtTick, formatIsoDate } from '../sim/time';
import { isHeavy, remainingCentihours, routeFor, unitIds, unitSpeed } from '../sim/movement';
import { manningBp } from '../sim/combat';
import { isNight } from '../sim/environment';
import { intelMap } from '../sim/intel';
import { templateInfo, UNIT_TYPE_STATS } from '../sim/unitTypes';
import { FORT_LEVEL, type GameState, type ProvinceStatic } from '../sim/types';
import type { ClockSnapshot, ControlSnapshot, EventView, FromWorker, RouteView, ToWorker, UnitView, WorldSnapshot } from './protocol';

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
  const trenches = new Uint16Array(n);
  const mines = new Uint16Array(n);
  const obstacles = new Uint16Array(n);
  order.forEach((id, i) => {
    const p = s.provinces[id]!;
    owner[i] = p.owner === 'RU' ? 1 : 0;
    controlPct[i] = p.controlPct;
    greyZone[i] = p.greyZone ? 1 : 0;
    trenches[i] = Math.floor((p.fortifications.trenches * 100) / FORT_LEVEL);
    mines[i] = Math.floor((p.fortifications.mines * 100) / FORT_LEVEL);
    obstacles[i] = Math.floor((p.fortifications.obstacles * 100) / FORT_LEVEL);
  });
  return { owner, controlPct, greyZone, trenches, mines, obstacles };
}

const controlBuffers = (c: ControlSnapshot): Transferable[] => [c.owner.buffer, c.controlPct.buffer, c.greyZone.buffer, c.trenches.buffer, c.mines.buffer, c.obstacles.buffer];

function world(s: GameState): WorldSnapshot {
  return {
    battles: Object.keys(s.battles)
      .sort()
      .map((pid) => {
        const b = s.battles[pid]!;
        return {
          province: pid,
          attacker: b.attacker,
          ratio: b.ratio,
          controlPct: s.provinces[pid]!.controlPct,
          hours: s.tick - b.startTick,
          attackers: [...b.attackers],
          defenders: [...b.defenders],
          widthAttacker: b.widthAttacker,
          widthDefender: b.widthDefender,
          lossesAttacker: { ...b.lossesAttacker },
          lossesDefender: { ...b.lossesDefender },
          modifiers: b.modifiers.map((m) => ({ ...m })),
        };
      }),
    bridges: Object.keys(s.bridges)
      .sort()
      .map((id) => {
        const b = s.bridges[id]!;
        return {
          id,
          kind: b.kind,
          river: b.river,
          a: b.a,
          b: b.b,
          x: b.x,
          y: b.y,
          condition: b.condition,
          repairDays: b.repair ? Math.ceil((b.repair.total - b.repair.elapsed) / 24) : null,
        };
      }),
    plans: Object.keys(s.plans)
      .sort()
      .filter((id) => s.plans[id]!.side === s.playerSide)
      .map((id) => {
        const p = s.plans[id]!;
        return { id, side: p.side, unitIds: [...p.unitIds], front: [...p.front], arrow: [...p.arrow], executing: p.executing };
      }),
    weather: Object.fromEntries(Object.entries(s.weather).map(([k, w]) => [k, w.kind])),
    night: isNight(s),
    casualties: { UA: { ...s.casualties.UA }, RU: { ...s.casualties.RU } },
    prisoners: { ...s.prisoners },
    events: s.eventLog.slice(-EVENTS_SHOWN).map((e): EventView => {
      const params = { ...(e.params ?? {}) };
      const seen = typeof params['unit'] === 'string' ? seenUnits.get(params['unit']) : undefined;
      return seen ? { tick: e.tick, key: e.key, params, unit: seen } : { tick: e.tick, key: e.key, params };
    }),
  };
}

const EVENTS_SHOWN = 6;
/** Names of units the player has identified, so events about them can name them after they are gone. */
const seenUnits = new Map<string, NonNullable<EventView['unit']>>();

let lastWorldKey = '';
function postWorldIfChanged(s: GameState) {
  const w = world(s);
  const key = JSON.stringify(w);
  if (key === lastWorldKey) return;
  lastWorldKey = key;
  post({ type: 'world', world: w });
}

function unitViews(s: GameState): UnitView[] {
  const intel = intelMap(s, s.playerSide);
  const out: UnitView[] = [];
  for (const id of unitIds(s)) {
    const u = s.units[id]!;
    const lv = intel.get(id) ?? 'unknown';
    if (lv === 'unknown') continue;
    const t = templateInfo(u.template);
    const m = u.move;
    const battle = s.battles[u.province] ?? (u.attack ? s.battles[u.attack.target] : undefined);
    const inBattle = !!battle && (battle.attackers.includes(id) || battle.defenders.includes(id)) && !m;
    const v: UnitView = {
      id,
      intel: lv,
      side: u.side,
      name: u.name,
      template: u.template,
      type: u.type,
      symbol: t.symbol ?? UNIT_TYPE_STATS[u.type].symbol,
      echelon: t.echelon,
      men: u.men,
      menFull: t.men,
      manning: Math.round(manningBp(u) / 100),
      equipmentFill: Math.round(u.equipmentFill / 100),
      org: Math.round(u.org / 100),
      sector: u.sector,
      province: u.province,
      legTo: m?.legTo ?? null,
      legProgress: m && m.legTo !== null && m.legTotal > 0 ? Math.floor((m.legElapsed * 1000) / m.legTotal) : 0,
      returning: m?.returning ?? false,
      path: m ? [...m.path] : [],
      target: m?.target ?? null,
      etaHours: Math.ceil(remainingCentihours(s, u) / 100),
      fatigue: Math.round(u.fatigue / 100),
      morale: Math.round(u.morale / 100),
      dug: u.dug,
      readyIn: u.readyIn,
      attackTarget: u.attack?.target ?? null,
      attackType: u.attack?.type ?? null,
      prepareIn: u.attack?.prepareIn ?? 0,
      plan: u.plan,
      inBattle,
    };
    if (lv === 'detected') {
      // Something is there, but not what: no name, type or exact strength.
      Object.assign(v, {
        name: { list: 'unknown', n: 0 },
        template: '?',
        symbol: 'unknown',
        echelon: 'unknown',
        men: Math.round(u.men / 500) * 500,
        menFull: 0,
        manning: 0,
        equipmentFill: 0,
        org: 0,
        sector: '',
        path: [],
        target: null,
        etaHours: 0,
        fatigue: 0,
        morale: 0,
        attackTarget: null,
        attackType: null,
        prepareIn: 0,
        plan: null,
      });
    } else if (u.side !== s.playerSide) {
      // Identified enemies: type and size, not their orders.
      Object.assign(v, { path: [], target: null, etaHours: 0, attackTarget: null, attackType: null, prepareIn: 0, plan: null, sector: '' });
    }
    if (lv === 'identified') seenUnits.set(id, { side: u.side, name: u.name, template: u.template });
    out.push(v);
  }
  return out;
}

/** Changes whenever something about the units that the UI shows has changed. */
function unitsKey(s: GameState): string {
  let h = 0;
  // Intel changes with night, weather and battles even when no unit moves.
  for (const [id, lv] of intelMap(s, s.playerSide)) {
    const str = `${id}${lv}`;
    for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) | 0;
  }
  for (const id of unitIds(s)) {
    const u = s.units[id]!;
    const m = u.move;
    const str = `${u.province}|${m ? `${m.legTo}|${m.legElapsed}|${m.returning}|${m.path.length}|${m.target}` : ''}|${u.men}|${Math.round(u.org / 100)}|${u.dug}|${u.attack?.target}|${u.attack?.prepareIn}|${u.readyIn}|${u.plan}|${s.tick % 24 === 0 ? s.tick : ''}`;
    for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) | 0;
  }
  return String(h);
}

let lastUnitsKey = '';
function postUnitsIfChanged(s: GameState) {
  const key = unitsKey(s);
  if (key === lastUnitsKey) return;
  lastUnitsKey = key;
  post({ type: 'units', units: unitViews(s) });
}

function routePreview(s: GameState, queryId: number, ids: string[], target: string): FromWorker {
  const routes: RouteView[] = [];
  const unreachable: string[] = [];
  for (const id of [...ids].sort()) {
    const u = s.units[id];
    if (!u || u.side !== s.playerSide) continue;
    // Preview from where the unit stands, or from the province it is entering.
    const from = u.move?.legTo && !u.move.returning ? u.move.legTo : u.province;
    const r = routeFor(s, u.side, unitSpeed(u, s.tick), from, target, isHeavy(u));
    if (!r) {
      unreachable.push(id);
      continue;
    }
    const leg = u.move?.legTo && !u.move.returning ? u.move.legTotal - u.move.legElapsed : 0;
    routes.push({ unitId: id, path: [from, ...r.path], etaHours: Math.ceil((leg + r.cost) / 100) });
  }
  return { type: 'route', queryId, target, routes, unreachable };
}

function controlKey(c: ControlSnapshot): string {
  let h = 0;
  for (let i = 0; i < c.owner.length; i++)
    h = (Math.imul(h, 31) + c.owner[i]! * 7 + c.controlPct[i]! + c.greyZone[i]! * 101 + c.trenches[i]! * 3 + c.mines[i]! * 5 + c.obstacles[i]! * 11) | 0;
  return String(h);
}

function loop() {
  const now = performance.now();
  const dt = Math.min(1, (now - last) / 1000);
  last = now;
  if (!state) return;
  if (state.paused) {
    if (state.orderQueue.length) {
      applyPendingOrders(state);
      postUnitsIfChanged(state);
      postWorldIfChanged(state);
    }
    return;
  }
  carry += dt * TICKS_PER_SECOND[state.speed]!;
  let n = Math.min(Math.floor(carry), MAX_TICKS_PER_FRAME);
  carry -= Math.floor(carry);
  if (n === 0 && state.orderQueue.length) applyPendingOrders(state);
  const ran = n > 0;
  while (n-- > 0) step(state);
  post({ type: 'clock', clock: clock(state) });
  postUnitsIfChanged(state);
  if (ran) postWorldIfChanged(state);
  postControlIfChanged(state);
}

function postControlIfChanged(s: GameState) {
  const c = control(s);
  const key = controlKey(c);
  if (key !== lastControlKey) {
    lastControlKey = key;
    post({ type: 'control', control: c }, controlBuffers(c));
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
      state = createGameState(provinces, scenario, { seed: msg.seed, playerSide: msg.playerSide }, msg.bridges);
      seenUnits.clear();
      const c = control(state);
      lastControlKey = controlKey(c);
      lastUnitsKey = unitsKey(state);
      const w = world(state);
      lastWorldKey = JSON.stringify(w);
      post({ type: 'ready', scenarioId: scenario.id, clock: clock(state), control: c, units: unitViews(state), world: w }, controlBuffers(c));
      last = performance.now();
    } else if (msg.type === 'order' && state) {
      enqueueOrder(state, state.playerSide, msg.command);
      if (state.paused) {
        applyPendingOrders(state);
        post({ type: 'clock', clock: clock(state) });
        postUnitsIfChanged(state);
        postWorldIfChanged(state);
      }
    } else if (msg.type === 'routeQuery' && state) {
      post(routePreview(state, msg.queryId, msg.unitIds, msg.target));
    }
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};

setInterval(loop, 1000 / 30);
