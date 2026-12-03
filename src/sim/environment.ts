// Weather, daylight and foliage (chapter 5 in docs/spilldesign.md, Vær og årstid).
//
// Each oblast has its own weather. A spell of clear weather, rain (snow in winter) or fog
// lasts 1–5 days, then a new one is drawn with the seeded RNG at local midnight.

import { BALANCE, type Balance } from './balance';
import { nextInt, nextRange } from './rng';
import { dateAtTick } from './time';
import type { GameState, Weather, WeatherKind } from './types';

/** Oblast ids on the map, sorted (the order weather is drawn in). */
export function oblastIds(state: GameState): string[] {
  return [...new Set(Object.values(state.provinces).map((p) => p.oblast))].sort();
}

function drawWeather(state: GameState, month: number, b: Balance): Weather {
  const c = b.weather.chances;
  const r = nextInt(state.rng, c.clear + c.rain + c.fog);
  let kind: WeatherKind = r < c.clear ? 'clear' : r < c.clear + c.rain ? 'rain' : 'fog';
  if (kind === 'rain' && b.movement.winterMonths.includes(month)) kind = 'snow';
  const days = nextRange(state.rng, b.weather.minDays, b.weather.maxDays);
  return { kind, until: state.tick + days * 24 };
}

/** Local hour (0–23) at the current tick. */
export function localHour(state: GameState, b: Balance = BALANCE): number {
  const d = dateAtTick(state.startDate, state.tick);
  return (((d.hour + b.weather.utcOffsetHours) % 24) + 24) % 24;
}

/** Weather for every oblast at the start of a game. */
export function initWeather(state: GameState, b: Balance = BALANCE): void {
  const month = dateAtTick(state.startDate, state.tick).month;
  state.weather = {};
  for (const o of oblastIds(state)) state.weather[o] = drawWeather(state, month, b);
}

/** New weather where the spell has run out, once a day at local midnight. */
export function stepWeather(state: GameState, b: Balance = BALANCE): void {
  if (localHour(state, b) !== 0) return;
  const month = dateAtTick(state.startDate, state.tick).month;
  for (const o of oblastIds(state)) {
    const w = state.weather[o];
    if (!w || w.until <= state.tick) state.weather[o] = drawWeather(state, month, b);
  }
}

export function weatherAt(state: GameState, provinceId: string): WeatherKind {
  return state.weather[state.provinces[provinceId]!.oblast]?.kind ?? 'clear';
}

/** Rain, snow and fog weaken drones and aircraft. */
export function isBadWeather(kind: WeatherKind): boolean {
  return kind !== 'clear';
}

/** Night from the daylight hours of the month (Kyiv), centred on local noon. */
export function isNight(state: GameState, b: Balance = BALANCE): boolean {
  const month = dateAtTick(state.startDate, state.tick).month;
  const dl = b.weather.daylightHours[month - 1]!;
  const h = localHour(state, b);
  return 2 * h < 24 - dl || 2 * h >= 24 + dl;
}

/** Leaves on the trees: more cover in forest belts. */
export function hasFoliage(state: GameState, b: Balance = BALANCE): boolean {
  return b.weather.foliageMonths.includes(dateAtTick(state.startDate, state.tick).month);
}

export function isFrozen(state: GameState, b: Balance = BALANCE): boolean {
  return b.movement.winterMonths.includes(dateAtTick(state.startDate, state.tick).month);
}

export function isMudSeason(state: GameState, b: Balance = BALANCE): boolean {
  return b.movement.mudMonths.includes(dateAtTick(state.startDate, state.tick).month);
}
