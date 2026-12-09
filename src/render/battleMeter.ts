// The battle meter from 0 to 100 (docs/kamp.md, section 14), seen from the player's side.
// Pure functions: it reads what the worker sends about a battle and never changes anything.
//
//   kampmåler = 50 + 25 × styrke + 15 × kontroll + 10 × organisasjon, rounded, 0–100
//
// styrke = clamp(log2(own / enemy) / 2, −1, 1): 2:1 gives +12.5, 3:1 about +20 and 4:1 +25.
// organisasjon goes from −1 to +1 as (own − enemy) / (own + enemy). kontroll is the change in
// control over the last six hours, from the player's side, divided by controlScale percentage
// points and clamped to −1..+1. The numbers are in balance.json (battleMeter). The meter uses the same numbers as the battle panel;
// when an enemy formation in the battle is not identified, the value is marked as uncertain.

import { BALANCE } from '../sim/balance';
import type { BattleSample, Side } from '../sim/types';

const M = BALANCE.battleMeter;

export type MeterBand = 'win' | 'even' | 'lose';
export type MeterTrend = 'up' | 'down' | 'flat';

/** What the meter needs from a battle (a subset of BattleView). */
export interface MeterBattle {
  attacker: Side;
  /** Strength ratio attacker : defender in basis points (10 000 = 1.0). */
  ratio: number;
  history: BattleSample[];
  attackers: string[];
  defenders: string[];
  /** Front width per side last tick, used to weigh battles in a front section. */
  widthAttacker: number;
  widthDefender: number;
}

export interface MeterReading {
  value: number;
  /** The value six hours ago, for the trend arrow. */
  previous: number;
  trend: MeterTrend;
  band: MeterBand;
  /** An enemy formation in the battle is not identified: show "~" and a soft ring. */
  uncertain: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** (own − enemy) / (own + enemy), from −1 to +1; 0 when both are 0. */
export function balance(own: number, enemy: number): number {
  const sum = own + enemy;
  return sum > 0 ? clamp((own - enemy) / sum, -1, 1) : 0;
}

/** Strength from the player's side on a log scale: clamp(log2(own / enemy) / 2, −1, 1). */
export function strengthTerm(own: number, enemy: number): number {
  if (own <= 0 && enemy <= 0) return 0;
  if (own <= 0) return -1;
  if (enemy <= 0) return 1;
  return clamp(Math.log2(own / enemy) / M.strengthLog2Divisor, -1, 1);
}

/** The formula itself, with every input already from −1 to +1. */
export function meterFormula(strength: number, control: number, org: number): number {
  const w = M.weights;
  const d = w.strength * clamp(strength, -1, 1) + w.control * clamp(control, -1, 1) + w.org * clamp(org, -1, 1);
  // Rounded away from 50, so the two sides always read 100 minus each other.
  return clamp(50 + Math.sign(d) * Math.round(Math.abs(d) + 1e-9), 0, 100);
}

/** Colour band: green over 55, yellow from 45 to 55, red under 45. */
export function meterBand(value: number): MeterBand {
  return value > M.greenAbove ? 'win' : value < M.redBelow ? 'lose' : 'even';
}

/** The latest sample at or before a tick, or the first sample if all are later. */
export function sampleAt(history: BattleSample[], tick: number): BattleSample | undefined {
  let best: BattleSample | undefined;
  for (const h of history) if (h.tick <= tick && (!best || h.tick >= best.tick)) best = h;
  return best ?? history[0];
}

function valueAt(b: MeterBattle, player: Side, sample: BattleSample | undefined, ratio: number): number {
  const sign = b.attacker === player ? 1 : -1;
  const r = Math.max(0, (sample?.ratio ?? ratio) / 10_000);
  // Strength from the player's side: the attacker's ratio, or its inverse for the defender.
  const strength = sign * strengthTerm(r, 1);
  let control = 0;
  let org = 0;
  if (sample) {
    const before = sampleAt(b.history, sample.tick - M.trendHours);
    if (before && before !== sample) control = (sign * (sample.control - before.control)) / M.controlScale;
    const own = b.attacker === player ? sample.orgAttacker : sample.orgDefender;
    const enemy = b.attacker === player ? sample.orgDefender : sample.orgAttacker;
    org = balance(own, enemy);
  }
  return meterFormula(strength, control, org);
}

/**
 * The meter for one battle from the player's side.
 * `known(id)` says whether the player has identified an enemy formation.
 */
export function battleMeter(b: MeterBattle, player: Side, known: (unitId: string) => boolean): MeterReading {
  const last = b.history[b.history.length - 1];
  const value = valueAt(b, player, last, b.ratio);
  const past = last ? sampleAt(b.history, last.tick - M.trendHours) : undefined;
  const previous = past && past !== last ? valueAt(b, player, past, b.ratio) : value;
  const diff = value - previous;
  const trend: MeterTrend = diff >= M.trendDeadband ? 'up' : diff <= -M.trendDeadband ? 'down' : 'flat';
  const enemies = b.attacker === player ? b.defenders : b.attackers;
  return { value, previous, trend, band: meterBand(value), uncertain: enemies.some((id) => !known(id)) };
}

/** One meter for a front section on level 1: the battles weighted by how many battalions fight. */
export function sectorMeter(readings: { reading: MeterReading; weight: number }[]): MeterReading | null {
  if (!readings.length) return null;
  let sum = 0;
  let prev = 0;
  let wsum = 0;
  for (const { reading, weight } of readings) {
    const w = Math.max(1, weight);
    sum += reading.value * w;
    prev += reading.previous * w;
    wsum += w;
  }
  const value = Math.round(sum / wsum);
  const previous = Math.round(prev / wsum);
  const diff = value - previous;
  return {
    value,
    previous,
    trend: diff >= M.trendDeadband ? 'up' : diff <= -M.trendDeadband ? 'down' : 'flat',
    band: meterBand(value),
    uncertain: readings.some((r) => r.reading.uncertain),
  };
}

/** The battle has turned since the last reading: the colour band changed. */
export function meterTurned(before: MeterBand | undefined, now: MeterBand): boolean {
  return before !== undefined && before !== now;
}

/** Colours: green/yellow/red, or blue/yellow/orange in colour-blind mode. */
export function meterColor(band: MeterBand, colorBlind: boolean): string {
  if (band === 'even') return '#C9A227';
  if (band === 'win') return colorBlind ? '#2F6DB5' : '#4E8A3A';
  return colorBlind ? '#D9822B' : '#B23A2E';
}

/** Ring pattern in colour-blind mode: solid for winning, dashed for losing. */
export function meterRingDash(band: MeterBand, colorBlind: boolean): string | null {
  return colorBlind && band === 'lose' ? '4 3' : null;
}

/** The text on the plate: the number, with "~" when the enemy is not identified. */
export function meterLabel(r: MeterReading): string {
  return r.uncertain ? `~${r.value}` : String(r.value);
}
